import 'server-only';

import { convertToPlainObject } from '@/lib/utils';
import { prisma } from '@/lib/db/prisma';
import { PAGE_SIZE } from '@/config/pagination';
import { Prisma } from '@prisma/client';
import { requireAdmin, requireUser } from '@/lib/auth/guards';
import { LOW_STOCK_THRESHOLD } from '@/features/products/constants';
import { BANK_TRANSFER } from '@/features/checkout/payment-methods';
import { normalizePhone } from '@/lib/phone';
import { parseOrderSearch } from '@/features/orders/reference';
import {
  OPEN_ORDER_STATUSES,
  ORDER_STATUSES,
  OrderStatus,
  PAID_ORDER_STATUSES,
} from '@/features/orders/status';
import type { FulfilmentStage, OrderSource } from '@/features/orders/channels';

// Get order by id
export async function getOrderById(orderId: string) {
  const data = await prisma.order.findFirst({
    where: {
      id: orderId,
    },
    include: {
      orderitems: { orderBy: { name: 'asc' } },
      user: { select: { name: true, email: true } },
      enteredBy: { select: { name: true } },
      campaign: { select: { name: true } },
    },
  });

  return convertToPlainObject(data);
}

// Get the signed-in user's orders, newest first, with their items
export async function getMyOrders({
  limit = PAGE_SIZE,
  page,
}: {
  limit?: number;
  page: number;
}) {
  const { userId } = await requireUser();

  const [data, dataCount] = await Promise.all([
    prisma.order.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: limit,
      skip: (page - 1) * limit,
      include: { orderitems: true },
      // paymentResult is legacy PayPal/Stripe data; keep it off the page
      omit: { paymentResult: true },
    }),
    prisma.order.count({ where: { userId } }),
  ]);

  return {
    data: convertToPlainObject(data),
    totalCount: dataCount,
    totalPages: Math.max(1, Math.ceil(dataCount / limit)),
  };
}

// Totals for the signed-in user's account overview
export async function getMyOrderStats() {
  const { userId } = await requireUser();

  const [total, inProgress, spent] = await Promise.all([
    prisma.order.count({ where: { userId } }),
    prisma.order.count({
      where: { userId, status: { in: OPEN_ORDER_STATUSES } },
    }),
    prisma.order.aggregate({
      where: { userId, status: { in: PAID_ORDER_STATUSES } },
      _sum: { totalPrice: true },
    }),
  ]);

  return {
    total,
    inProgress,
    // Cash is recorded when an admin marks the order paid
    totalSpent: spent._sum.totalPrice?.toString() ?? '0',
  };
}

// Counts, latest orders and low stock for the admin overview. Sales figures
// (revenue, trends, best sellers) are in features/dashboard/queries.ts.
export async function getOrderSummary() {
  await requireAdmin();

  const [productsCount, usersCount, statusGroups, latestSales, lowStock] =
    await Promise.all([
      prisma.product.count(),
      prisma.user.count(),
      prisma.order.groupBy({ by: ['status'], _count: { _all: true } }),
      prisma.order.findMany({
        orderBy: { createdAt: 'desc' },
        include: { user: { select: { name: true } } },
        take: 10,
      }),
      prisma.product.findMany({
        where: { stock: { lte: LOW_STOCK_THRESHOLD } },
        orderBy: [{ stock: 'asc' }, { name: 'asc' }],
        select: { id: true, name: true, stock: true },
        take: 8,
      }),
    ]);

  const ordersByStatus = Object.fromEntries(
    ORDER_STATUSES.map((status) => [status, 0])
  ) as Record<OrderStatus, number>;
  for (const group of statusGroups) {
    ordersByStatus[group.status] = group._count._all;
  }

  return {
    ordersCount: Object.values(ordersByStatus).reduce((a, b) => a + b, 0),
    ordersByStatus,
    productsCount,
    usersCount,
    latestSales,
    lowStock,
  };
}

// The admin orders search: buyer name, order reference (#3F9A1C) or full id,
// or a phone number (the one on the order, or the buyer's current one), so a
// bank transfer slip sent on WhatsApp can be matched by its message or sender
async function orderSearchFilter(
  text: string
): Promise<Prisma.OrderWhereInput> {
  const or: Prisma.OrderWhereInput[] = [
    { user: { name: { contains: text, mode: 'insensitive' } } },
    { invoiceNumber: { contains: text, mode: 'insensitive' } },
  ];
  // Entered orders may have no account: match the name on the order too
  const named = await prisma.$queryRaw<Array<{ id: string }>>`
    SELECT "id" FROM "Order"
    WHERE "shippingAddress"->>'fullName' ILIKE ${`%${text.replace(/[\\%_]/g, '\\$&')}%`}
    LIMIT 200`;
  if (named.length > 0) or.push({ id: { in: named.map((row) => row.id) } });

  const order = parseOrderSearch(text);
  if (order && 'id' in order) or.push({ id: order.id });
  if (order && 'ref' in order) {
    // The reference is 6 checked hex characters, safe in a LIKE pattern
    const rows = await prisma.$queryRaw<Array<{ id: string }>>`
      SELECT "id" FROM "Order" WHERE "id"::text LIKE ${`%${order.ref}`}`;
    if (rows.length > 0) or.push({ id: { in: rows.map((row) => row.id) } });
  }

  const phone = normalizePhone(text);
  if (phone) {
    const rows = await prisma.$queryRaw<Array<{ id: string }>>`
      SELECT "id" FROM "Order" WHERE "shippingAddress"->>'phone' = ${phone}`;
    if (rows.length > 0) or.push({ id: { in: rows.map((row) => row.id) } });
    or.push({ user: { phoneNumber: phone } });
  }

  return { OR: or };
}

// Get all orders, optionally filtered by search text and status.
// `awaitingTransfer` lists bank transfer orders still waiting for the admin
// to confirm the money, oldest first (the queue to work through). `open`
// lists pending and paid orders; `fulfilment` narrows to one stage.
export async function getAllOrders({
  limit = PAGE_SIZE,
  page,
  query,
  status,
  source,
  fulfilment,
  awaitingTransfer = false,
  open = false,
}: {
  limit?: number;
  page: number;
  query?: string;
  status?: OrderStatus;
  source?: OrderSource;
  fulfilment?: FulfilmentStage;
  awaitingTransfer?: boolean;
  open?: boolean;
}) {
  await requireAdmin();

  const text = query && query !== 'all' ? query.trim() : '';

  const where: Prisma.OrderWhereInput = {
    ...(text ? await orderSearchFilter(text) : {}),
    ...(awaitingTransfer
      ? { status: 'PENDING', paymentMethod: BANK_TRANSFER }
      : open
        ? { status: { in: OPEN_ORDER_STATUSES } }
        : status
          ? { status }
          : {}),
    ...(source ? { source } : {}),
    ...(fulfilment ? { fulfilment } : {}),
  };

  const [data, dataCount] = await Promise.all([
    prisma.order.findMany({
      where,
      orderBy: { createdAt: awaitingTransfer ? 'asc' : 'desc' },
      take: limit,
      skip: (page - 1) * limit,
      include: { user: { select: { name: true } } },
      // paymentResult is legacy PayPal/Stripe data
      omit: { paymentResult: true },
    }),
    prisma.order.count({ where }),
  ]);

  return {
    data,
    totalPages: Math.ceil(dataCount / limit),
  };
}

// How many bank transfer orders wait for the admin to confirm the money
export async function countOrdersAwaitingTransfer() {
  await requireAdmin();

  return prisma.order.count({
    where: { status: 'PENDING', paymentMethod: BANK_TRANSFER },
  });
}
