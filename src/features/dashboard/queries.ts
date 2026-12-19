import 'server-only';

import { Prisma } from '@prisma/client';
import { prisma } from '@/lib/db/prisma';
import { requireAdmin } from '@/lib/auth/guards';
import { businessConfig } from '@/config/business';
import { BANK_TRANSFER } from '@/features/checkout/payment-methods';
import {
  bucketLabel,
  bucketStarts,
  DateWindow,
  Period,
  zonedMidnight,
} from '@/features/dashboard/period';
import { fillSeries, toNumber, withShare } from '@/features/dashboard/metrics';
import type {
  ActionQueue,
  AdminCounters,
  CustomerStats,
  PipelineStage,
  ProductSales,
  CategoryPerformance,
  KpiSet,
  MonthlyReportRow,
  PaymentMethodBreakdown,
  ProductPerformance,
  SalesTotals,
  SourceBreakdown,
  TrendPoint,
} from '@/features/dashboard/types';
import {
  FULFILMENT_STAGES,
  type OrderSource,
} from '@/features/orders/channels';
import { OPEN_ORDER_STATUSES } from '@/features/orders/status';
import { LOW_STOCK_THRESHOLD } from '@/features/products/constants';
import {
  getExpenseTotal,
  getMonthlyExpenses,
} from '@/features/expenses/queries';

// Every report here counts a *sale*: an order whose payment was received
// (PAID or DELIVERED), dated when it was paid. Older orders without paidAt
// fall back to when they were placed. Columns are UTC timestamps; local
// bucketing converts them to the business time zone first.
const TZ = businessConfig.timeZone;
const SOLD = Prisma.sql`o."status" IN ('PAID', 'DELIVERED')`;
const SALE_AT = Prisma.sql`COALESCE(o."paidAt", o."createdAt")`;
const localTime = (column: Prisma.Sql) =>
  Prisma.sql`((${column}) AT TIME ZONE 'UTC') AT TIME ZONE ${TZ}`;
const inWindow = (column: Prisma.Sql, w: Pick<DateWindow, 'from' | 'to'>) =>
  Prisma.sql`${column} >= ${w.from} AND ${column} < ${w.to}`;

type Money = Prisma.Decimal | string | number | null;
const money = (value: Money) => (value ?? 0).toString();

async function salesTotals(w: DateWindow): Promise<SalesTotals> {
  const [orders] = await prisma.$queryRaw<
    Array<{
      orders: number;
      revenue: Money;
      delivery: Money;
      customers: number;
    }>
  >`
    SELECT count(*)::int AS "orders",
           sum(o."itemsPrice") AS "revenue",
           sum(o."shippingPrice") AS "delivery",
           count(DISTINCT o."userId")::int AS "customers"
    FROM "Order" o
    WHERE ${SOLD} AND ${inWindow(SALE_AT, w)}`;
  const [units] = await prisma.$queryRaw<Array<{ units: number }>>`
    SELECT COALESCE(sum(i."qty"), 0)::int AS "units"
    FROM "OrderItem" i JOIN "Order" o ON o."id" = i."orderId"
    WHERE ${SOLD} AND ${inWindow(SALE_AT, w)}`;

  return {
    orders: orders.orders,
    units: units.units,
    revenue: money(orders.revenue),
    deliveryCharges: money(orders.delivery),
    customers: orders.customers,
  };
}

async function countPlaced(w: DateWindow) {
  return prisma.order.count({
    where: { createdAt: { gte: w.from, lt: w.to } },
  });
}

async function countCancelled(w: DateWindow) {
  return prisma.order.count({
    where: { status: 'CANCELLED', cancelledAt: { gte: w.from, lt: w.to } },
  });
}

async function countNewCustomers(w: DateWindow) {
  return prisma.user.count({
    where: { role: 'user', createdAt: { gte: w.from, lt: w.to } },
  });
}

// Of the customers who bought in the window, how many bought for the first
// time and how many had bought before
async function buyerMix(w: DateWindow) {
  const [row] = await prisma.$queryRaw<
    Array<{ firstTime: number; returning: number }>
  >`
    WITH firsts AS (
      SELECT o."userId", min(${SALE_AT}) AS "first"
      FROM "Order" o
      WHERE ${SOLD}
      GROUP BY o."userId"
    )
    SELECT count(*) FILTER (WHERE f."first" >= ${w.from})::int AS "firstTime",
           count(*) FILTER (WHERE f."first" < ${w.from})::int AS "returning"
    FROM firsts f
    WHERE f."userId" IN (
      SELECT o."userId" FROM "Order" o WHERE ${SOLD} AND ${inWindow(SALE_AT, w)}
    )`;
  return row;
}

// Headline numbers for the period and the one before it
export async function getKpis(period: Period): Promise<KpiSet> {
  await requireAdmin();

  const [
    current,
    previous,
    newCurrent,
    newPrevious,
    cancelledCurrent,
    cancelledPrevious,
    placedCurrent,
    placedPrevious,
    buyers,
    expensesCurrent,
    expensesPrevious,
  ] = await Promise.all([
    salesTotals(period),
    salesTotals(period.previous),
    countNewCustomers(period),
    countNewCustomers(period.previous),
    countCancelled(period),
    countCancelled(period.previous),
    countPlaced(period),
    countPlaced(period.previous),
    buyerMix(period),
    getExpenseTotal(period),
    getExpenseTotal(period.previous),
  ]);

  return {
    current,
    previous,
    expenses: { current: expensesCurrent, previous: expensesPrevious },
    newCustomers: { current: newCurrent, previous: newPrevious },
    cancelled: { current: cancelledCurrent, previous: cancelledPrevious },
    placed: { current: placedCurrent, previous: placedPrevious },
    buyers,
  };
}

// Revenue and orders per day, week or month across the period
export async function getSalesTrend(period: Period): Promise<TrendPoint[]> {
  await requireAdmin();

  const rows = await prisma.$queryRaw<
    Array<{ bucket: string; revenue: Money; orders: number }>
  >`
    SELECT to_char(date_trunc(${period.bucket}, ${localTime(SALE_AT)}), 'YYYY-MM-DD') AS "bucket",
           sum(o."itemsPrice") AS "revenue",
           count(*)::int AS "orders"
    FROM "Order" o
    WHERE ${SOLD} AND ${inWindow(SALE_AT, period)}
    GROUP BY 1`;

  return fillSeries(
    bucketStarts(period, period.bucket),
    rows.map((row) => ({
      bucket: row.bucket,
      revenue: toNumber(money(row.revenue)),
      orders: row.orders,
    })),
    { revenue: 0, orders: 0 }
  ).map((point) => ({
    ...point,
    label: bucketLabel(point.bucket, period.bucket),
  }));
}

// Best sellers: most units, then most revenue
export async function getTopProducts(
  period: Period,
  limit = 10
): Promise<ProductPerformance[]> {
  await requireAdmin();

  const rows = await prisma.$queryRaw<
    Array<{ productId: string; name: string; units: number; revenue: Money }>
  >`
    SELECT i."productId",
           (array_agg(i."name" ORDER BY o."createdAt" DESC))[1] AS "name",
           sum(i."qty")::int AS "units",
           sum(i."qty" * i."price") AS "revenue"
    FROM "OrderItem" i JOIN "Order" o ON o."id" = i."orderId"
    WHERE ${SOLD} AND ${inWindow(SALE_AT, period)}
    GROUP BY i."productId"
    ORDER BY "units" DESC, "revenue" DESC
    LIMIT ${limit}`;

  return withShare(
    rows.map((row) => ({ ...row, revenue: money(row.revenue) })),
    (row) => toNumber(row.revenue)
  );
}

// Revenue by product category
export async function getCategoryBreakdown(
  period: Period
): Promise<CategoryPerformance[]> {
  await requireAdmin();

  const rows = await prisma.$queryRaw<
    Array<{ categoryId: string; name: string; units: number; revenue: Money }>
  >`
    SELECT c."id" AS "categoryId",
           c."name",
           sum(i."qty")::int AS "units",
           sum(i."qty" * i."price") AS "revenue"
    FROM "OrderItem" i
    JOIN "Order" o ON o."id" = i."orderId"
    JOIN "Product" p ON p."id" = i."productId"
    JOIN "Category" c ON c."id" = p."categoryId"
    WHERE ${SOLD} AND ${inWindow(SALE_AT, period)}
    GROUP BY c."id", c."name"
    ORDER BY "revenue" DESC`;

  return withShare(
    rows.map((row) => ({ ...row, revenue: money(row.revenue) })),
    (row) => toNumber(row.revenue)
  );
}

// Orders and revenue by how the customer paid
export async function getPaymentMethodBreakdown(
  period: Period
): Promise<PaymentMethodBreakdown[]> {
  await requireAdmin();

  const rows = await prisma.$queryRaw<
    Array<{ method: string; orders: number; revenue: Money }>
  >`
    SELECT o."paymentMethod" AS "method",
           count(*)::int AS "orders",
           sum(o."itemsPrice") AS "revenue"
    FROM "Order" o
    WHERE ${SOLD} AND ${inWindow(SALE_AT, period)}
    GROUP BY 1
    ORDER BY "orders" DESC`;

  return withShare(
    rows.map((row) => ({ ...row, revenue: money(row.revenue) })),
    (row) => row.orders
  );
}

// Orders and revenue by channel (website, WhatsApp, Instagram…)
export async function getSourceBreakdown(
  period: Period
): Promise<SourceBreakdown[]> {
  await requireAdmin();

  const rows = await prisma.$queryRaw<
    Array<{ source: OrderSource; orders: number; revenue: Money }>
  >`
    SELECT o."source"::text AS "source",
           count(*)::int AS "orders",
           sum(o."itemsPrice") AS "revenue"
    FROM "Order" o
    WHERE ${SOLD} AND ${inWindow(SALE_AT, period)}
    GROUP BY 1
    ORDER BY "revenue" DESC`;

  return withShare(
    rows.map((row) => ({ ...row, revenue: money(row.revenue) })),
    (row) => toNumber(row.revenue)
  );
}

// One row per month of the calendar year, like the spreadsheet's monthly
// report: months without sales are listed with zeros
export async function getMonthlyReport(
  year: number
): Promise<MonthlyReportRow[]> {
  await requireAdmin();

  const yearWindow = {
    from: zonedMidnight(`${year}-01-01`, TZ),
    to: zonedMidnight(`${year + 1}-01-01`, TZ),
  };
  const expenses = getMonthlyExpenses(year);
  const rows = await prisma.$queryRaw<
    Array<{
      month: string;
      orders: number;
      units: number;
      revenue: Money;
      delivery: Money;
    }>
  >`
    WITH sales AS (
      SELECT o."id", o."itemsPrice", o."shippingPrice",
             date_trunc('month', ${localTime(SALE_AT)}) AS "month"
      FROM "Order" o
      WHERE ${SOLD} AND ${inWindow(SALE_AT, yearWindow)}
    ), units AS (
      SELECT i."orderId", sum(i."qty") AS "units"
      FROM "OrderItem" i
      WHERE i."orderId" IN (SELECT "id" FROM sales)
      GROUP BY i."orderId"
    )
    SELECT to_char(s."month", 'YYYY-MM-DD') AS "month",
           count(*)::int AS "orders",
           COALESCE(sum(u."units"), 0)::int AS "units",
           sum(s."itemsPrice") AS "revenue",
           sum(s."shippingPrice") AS "delivery"
    FROM sales s LEFT JOIN units u ON u."orderId" = s."id"
    GROUP BY s."month"`;

  const keys = Array.from(
    { length: 12 },
    (_, m) => `${year}-${String(m + 1).padStart(2, '0')}-01`
  );
  const byMonth = new Map(rows.map((row) => [row.month, row]));
  const spent = await expenses;
  return keys.map((month) => {
    const row = byMonth.get(month);
    return {
      month,
      orders: row?.orders ?? 0,
      units: row?.units ?? 0,
      revenue: money(row?.revenue ?? 0),
      deliveryCharges: money(row?.delivery ?? 0),
      expenses: spent.get(month) ?? '0',
    };
  });
}

// Orders that need someone to do something, regardless of period
export async function getActionQueue(): Promise<ActionQueue> {
  await requireAdmin();

  const [pending, transfers, toDeliver] = await Promise.all([
    prisma.order.aggregate({
      where: { status: 'PENDING' },
      _count: { _all: true },
      _sum: { totalPrice: true, advancePaid: true },
    }),
    prisma.order.count({
      where: { status: 'PENDING', paymentMethod: BANK_TRANSFER },
    }),
    prisma.order.aggregate({
      where: { status: 'PAID' },
      _count: { _all: true },
      _sum: { totalPrice: true },
    }),
  ]);

  return {
    awaitingPayment: {
      count: pending._count._all,
      value: money(pending._sum.totalPrice),
      balance: money(
        toNumber(money(pending._sum.totalPrice)) -
          toNumber(money(pending._sum.advancePaid))
      ),
    },
    awaitingTransfer: transfers,
    toDeliver: {
      count: toDeliver._count._all,
      value: money(toDeliver._sum.totalPrice),
    },
  };
}

// The admin top bar's counters. Cheap counts only: they load on every admin
// page.
export async function getAdminCounters(): Promise<AdminCounters> {
  await requireAdmin();

  const [openOrders, awaitingTransfer, lowStock] = await Promise.all([
    prisma.order.count({ where: { status: { in: OPEN_ORDER_STATUSES } } }),
    prisma.order.count({
      where: { status: 'PENDING', paymentMethod: BANK_TRANSFER },
    }),
    prisma.product.count({ where: { stock: { lte: LOW_STOCK_THRESHOLD } } }),
  ]);

  return { openOrders, awaitingTransfer, lowStock };
}

// Open orders by fulfilment stage, in stage order (every stage listed, even
// when empty, so the pipeline keeps its shape)
export async function getFulfilmentPipeline(): Promise<PipelineStage[]> {
  await requireAdmin();

  const groups = await prisma.order.groupBy({
    by: ['fulfilment', 'status'],
    where: { status: { in: OPEN_ORDER_STATUSES } },
    _count: { _all: true },
    _sum: { totalPrice: true },
  });

  return FULFILMENT_STAGES.map((stage) => {
    const rows = groups.filter((g) => g.fulfilment === stage);
    return {
      stage,
      orders: rows.reduce((n, g) => n + g._count._all, 0),
      unpaid: rows
        .filter((g) => g.status === 'PENDING')
        .reduce((n, g) => n + g._count._all, 0),
      value: money(
        rows.reduce((sum, g) => sum + toNumber(money(g._sum.totalPrice)), 0)
      ),
    };
  });
}

// Units sold and item revenue per product since `since` (sales as everywhere
// here: paid or delivered, dated when paid). Products with no sales are left
// out of the map.
export async function getProductSales(
  productIds: string[],
  since: Date
): Promise<Map<string, ProductSales>> {
  await requireAdmin();
  if (productIds.length === 0) return new Map();

  const rows = await prisma.$queryRaw<
    Array<{ productId: string; units: number; revenue: Money }>
  >`
    SELECT i."productId",
           sum(i."qty")::int AS "units",
           sum(i."qty" * i."price") AS "revenue"
    FROM "OrderItem" i JOIN "Order" o ON o."id" = i."orderId"
    WHERE ${SOLD} AND ${SALE_AT} >= ${since}
      AND i."productId" IN (${Prisma.join(productIds.map((id) => Prisma.sql`${id}::uuid`))})
    GROUP BY i."productId"`;

  return new Map(
    rows.map((row) => [
      row.productId,
      { units: row.units, revenue: money(row.revenue) },
    ])
  );
}

// Each account's buying: orders placed (not counting cancelled ones), money
// paid, and when they last ordered
export async function getCustomerStats(
  userIds: string[]
): Promise<Map<string, CustomerStats>> {
  await requireAdmin();
  if (userIds.length === 0) return new Map();

  const [placed, paid] = await Promise.all([
    prisma.order.groupBy({
      by: ['userId'],
      where: { userId: { in: userIds }, status: { not: 'CANCELLED' } },
      _count: { _all: true },
      _max: { createdAt: true },
    }),
    prisma.order.groupBy({
      by: ['userId'],
      where: { userId: { in: userIds }, status: { in: ['PAID', 'DELIVERED'] } },
      _sum: { totalPrice: true },
    }),
  ]);

  const spent = new Map(
    paid.map((row) => [row.userId, money(row._sum.totalPrice)])
  );
  return new Map(
    placed
      .filter((row) => row.userId)
      .map((row) => [
        row.userId as string,
        {
          orders: row._count._all,
          spent: spent.get(row.userId) ?? '0',
          lastOrderAt: row._max.createdAt,
        },
      ])
  );
}

// Headline figures for the customers list: accounts, how many have bought,
// how many came back, and recent sign-ups
export async function getCustomerSummary(since: Date) {
  await requireAdmin();

  const [accounts, newAccounts, buyers] = await Promise.all([
    prisma.user.count(),
    prisma.user.count({ where: { createdAt: { gte: since } } }),
    prisma.order.groupBy({
      by: ['userId'],
      where: { userId: { not: null }, status: { in: ['PAID', 'DELIVERED'] } },
      _count: { _all: true },
    }),
  ]);

  return {
    accounts,
    newAccounts,
    buyers: buyers.length,
    repeatBuyers: buyers.filter((row) => row._count._all > 1).length,
  };
}
