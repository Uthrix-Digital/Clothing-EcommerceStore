'use server';

import { isRedirectError } from 'next/dist/client/components/redirect-error';
import { formatError } from '@/lib/utils';
import { getMyBag } from '@/features/bag/queries';
import { getUserById } from '@/features/users/queries';
import {
  insertOrderSchema,
  manualOrderSchema,
  orderDetailsSchema,
} from '@/features/orders/schemas';
import type {
  ManualOrderInput,
  OrderDetailsInput,
} from '@/features/orders/types';
import { prisma } from '@/lib/db/prisma';
import { setRecentOrder } from '@/features/orders/recent-order';
import { BagItem } from '@/features/bag/types';
import { productOptions } from '@/features/products/options';
import { z } from 'zod';
import {
  BANK_TRANSFER,
  isBankTransfer,
} from '@/features/checkout/payment-methods';
import { isPaymentMethodAvailable } from '@/features/checkout/queries';
import { MAX_UNPAID_BANK_TRANSFERS } from '@/features/checkout/bank-transfer';
import {
  deletePaymentSlip,
  uploadPaymentSlip,
} from '@/features/orders/payment-slips';
import { revalidatePath, updateTag } from 'next/cache';
import { BEST_SELLERS_CACHE_TAG } from '@/features/best-sellers/constants';
import { requireAdmin, requireUser } from '@/lib/auth/guards';
import {
  createManualOrder,
  transitionOrderStatus,
} from '@/features/orders/service';
import { isOrderStatus, ORDER_STATUS_LABELS } from '@/features/orders/status';
import { formatOrderRef } from '@/features/orders/reference';
import { balanceDue, orderCustomerName } from '@/features/orders/channels';

// Refresh both views of an order (the admin's and the customer's) and the
// pages that show stock
function revalidateOrderPages(orderId: string) {
  revalidatePath('/admin/orders');
  revalidatePath(`/admin/orders/${orderId}`);
  revalidatePath('/admin/overview');
  revalidatePath(`/order/${orderId}`);
  revalidatePath('/user/profile');
  // Paying or cancelling changes stock
  revalidatePath('/admin/products');
  revalidatePath('/product/[slug]', 'page');
  // The home page's best sellers count paid orders
  updateTag(BEST_SELLERS_CACHE_TAG);
}

// The slip file a form sent, or null. A file input with nothing chosen
// still sends an empty, unnamed File, which is not a slip.
function slipFromForm(formData: FormData) {
  const value = formData.get('paymentSlip');
  if (!(value instanceof File)) return null;
  return value.size > 0 || value.name !== '' ? value : null;
}

// Create order and create the order items. `formData` carries the payment
// method the place-order page showed. A bank transfer order is placed
// unpaid: its order page then shows the bank details, and the customer
// uploads the slip there (uploadOrderPaymentSlip) or sends it on WhatsApp.
export async function createOrder(formData: FormData = new FormData()) {
  const { userId } = await requireUser();

  try {
    const bag = await getMyBag();
    const user = await getUserById(userId);

    if (!bag || bag.items.length === 0) {
      return {
        success: false,
        message: 'Your bag is empty',
        redirectTo: '/bag',
      };
    }

    // Cash on delivery: the courier needs a phone number to call. Accounts
    // from before phones were collected add one on the shipping step.
    if (!user.address || !user.phoneNumber) {
      return {
        success: false,
        message: user.address
          ? 'Add a phone number so our courier can reach you'
          : 'Add your shipping address first',
        redirectTo: '/shipping-address',
      };
    }

    // A saved method the store no longer offers (e.g. PayPal, or bank transfer
    // with no active bank account) must be re-picked
    if (!(await isPaymentMethodAvailable(user.paymentMethod))) {
      return {
        success: false,
        message: 'Choose a payment method',
        redirectTo: '/payment-method',
      };
    }

    // The page showed one method; if it changed since (another tab), the
    // customer must see the current one before placing the order
    const shownMethod = formData.get('paymentMethod');
    if (typeof shownMethod === 'string' && shownMethod !== user.paymentMethod) {
      return {
        success: false,
        message: 'Your payment method changed. Please review your order.',
        redirectTo: '/place-order',
      };
    }

    // Bank details are shown only on an order page, so placing orders is how
    // they are reached. Cap the unpaid ones so they can't be farmed with
    // throwaway orders (and so admins aren't flooded with them).
    if (isBankTransfer(user.paymentMethod)) {
      const unpaid = await prisma.order.count({
        where: { userId, status: 'PENDING', paymentMethod: BANK_TRANSFER },
      });
      if (unpaid >= MAX_UNPAID_BANK_TRANSFERS) {
        return {
          success: false,
          message: `You already have ${unpaid} bank transfer orders waiting for payment. Please pay for those first, or choose cash on delivery.`,
        };
      }
    }

    // Every line needs the options its product asks for now. A line added
    // before the admin switched sizes or colours on has none: send the
    // customer back to pick them rather than place an order we can't fill.
    const missing = await linesMissingOptions(bag.items as BagItem[]);
    if (missing) {
      return {
        success: false,
        message: `Please choose a ${missing.need === 'size' ? 'size' : 'colour'} for ${missing.name}: remove it from your bag and add it again from its page.`,
        redirectTo: '/bag',
      };
    }

    // Create order object
    const order = insertOrderSchema.parse({
      userId: user.id,
      // Snapshot of the address and phone as they are now
      shippingAddress: {
        ...(user.address as object),
        phone: user.phoneNumber,
        phoneVerified: user.phoneNumberVerified,
      },
      paymentMethod: user.paymentMethod,
      itemsPrice: bag.itemsPrice,
      shippingPrice: bag.shippingPrice,
      taxPrice: bag.taxPrice,
      totalPrice: bag.totalPrice,
    });

    // Create a transaction to create order and order items in database
    const insertedOrderId = await prisma.$transaction(async (tx) => {
      // Create order
      const insertedOrder = await tx.order.create({ data: order });
      // Create order items from the bag items
      for (const item of bag.items as BagItem[]) {
        await tx.orderItem.create({
          data: {
            productId: item.productId,
            name: item.name,
            slug: item.slug,
            image: item.image,
            qty: item.qty,
            price: item.price,
            // The options picked on the product page (none on older lines)
            size: item.size || null,
            color: item.color || null,
            orderId: insertedOrder.id,
          },
        });
      }
      // Clear bag
      await tx.cart.update({
        where: { id: bag.id },
        data: {
          items: [],
          totalPrice: 0,
          taxPrice: 0,
          shippingPrice: 0,
          itemsPrice: 0,
        },
      });

      return insertedOrder.id;
    });

    if (!insertedOrderId) throw new Error('Order not created');

    // The thank-you page reads the order from this cookie (fixed URL)
    await setRecentOrder(insertedOrderId);

    return {
      success: true,
      message: 'Order created',
      redirectTo: '/thank-you',
    };
  } catch (error) {
    if (isRedirectError(error)) throw error;
    return { success: false, message: formatError(error) };
  }
}

// The first bag line whose product now asks for a size or colour the line
// doesn't have (null when every line is complete)
async function linesMissingOptions(items: BagItem[]) {
  const products = await prisma.product.findMany({
    where: { id: { in: [...new Set(items.map((item) => item.productId))] } },
    select: {
      id: true,
      images: true,
      hasColors: true,
      colors: true,
      hasSizes: true,
      sizes: true,
      hasSizeChart: true,
      sizeChart: true,
    },
  });
  const byId = new Map(products.map((p) => [p.id, p]));

  for (const item of items) {
    const product = byId.get(item.productId);
    if (!product) continue;
    const options = productOptions(product);
    if (options.sizes.length > 0 && !item.size) {
      return { name: item.name, need: 'size' };
    }
    if (options.colors.length > 0 && !item.color) {
      return { name: item.name, need: 'colour' };
    }
  }
  return null;
}

// The signed-in customer's own bank transfer order, while it still waits for
// payment: the only state in which its slip can change. Same message for
// "not found" and "not yours", so order ids can't be probed.
async function findOwnUnpaidTransfer(orderId: string, userId: string) {
  const id = z.string().uuid().safeParse(orderId);
  const order = id.success
    ? await prisma.order.findFirst({
        where: { id: id.data, userId },
        select: {
          id: true,
          status: true,
          paymentMethod: true,
          paymentSlip: true,
        },
      })
    : null;

  if (!order || !isBankTransfer(order.paymentMethod)) {
    throw new Error('Order not found');
  }
  if (order.status !== 'PENDING') {
    throw new Error('This order is no longer waiting for payment');
  }
  return order;
}

// The customer uploads (or replaces) the bank transfer slip on their order
// page, after paying with the details shown there
export async function uploadOrderPaymentSlip(
  orderId: string,
  formData: FormData
) {
  const { userId } = await requireUser();

  let newKey: string | null = null;
  try {
    const order = await findOwnUnpaidTransfer(orderId, userId);

    const slip = slipFromForm(formData);
    if (!slip) throw new Error('Choose your payment slip to upload');

    newKey = await uploadPaymentSlip(slip);

    // Only if nothing changed meanwhile (admin marked it paid, or another
    // upload landed first)
    const { count } = await prisma.order.updateMany({
      where: {
        id: order.id,
        userId,
        status: 'PENDING',
        paymentSlip: order.paymentSlip,
      },
      data: { paymentSlip: newKey },
    });
    if (count === 0) {
      throw new Error('This order changed. Refresh the page and try again.');
    }

    // The replaced slip belongs to nothing now
    await deletePaymentSlip(order.paymentSlip);
    newKey = null;

    revalidateOrderPages(order.id);
    return { success: true, message: 'Payment slip uploaded. Thank you!' };
  } catch (error) {
    await deletePaymentSlip(newKey);
    return { success: false, message: formatError(error) };
  }
}

// The customer says they sent (or didn't send) the slip on WhatsApp
export async function setSlipSentOnWhatsApp(orderId: string, sent: boolean) {
  const { userId } = await requireUser();

  try {
    const order = await findOwnUnpaidTransfer(orderId, userId);

    await prisma.order.updateMany({
      where: { id: order.id, userId, status: 'PENDING' },
      data: { slipSentOnWhatsApp: z.boolean().parse(sent) },
    });

    revalidateOrderPages(order.id);
    return {
      success: true,
      message: sent
        ? 'Thanks! We’ll check your slip and confirm your payment.'
        : 'Noted',
    };
  } catch (error) {
    return { success: false, message: formatError(error) };
  }
}

// Delete an order. A paid order that hasn't been delivered still holds its
// stock, so it has to be cancelled first (which puts the stock back).
export async function deleteOrder(id: string) {
  await requireAdmin();

  try {
    const order = await prisma.order.findUnique({
      where: { id },
      select: { status: true, paymentSlip: true },
    });
    if (!order) throw new Error('Order not found');
    if (order.status === 'PAID') {
      throw new Error('Cancel this order first to put its stock back');
    }

    await prisma.order.delete({ where: { id } });
    // The bank transfer slip belongs to the order only
    await deletePaymentSlip(order.paymentSlip);

    revalidatePath('/admin/orders');
    revalidatePath('/admin/overview');

    return {
      success: true,
      message: 'Order deleted successfully',
    };
  } catch (error) {
    return { success: false, message: formatError(error) };
  }
}

// Move an order to a new status (PAID records the cash collected on
// delivery). The allowed moves are in features/orders/status.ts.
export async function updateOrderStatus(orderId: string, status: string) {
  const { userId } = await requireAdmin();

  try {
    if (!isOrderStatus(status)) throw new Error('Invalid order status');

    await transitionOrderStatus({ orderId, to: status, actorId: userId });

    revalidateOrderPages(orderId);

    return {
      success: true,
      message: `Order marked ${ORDER_STATUS_LABELS[status].toLowerCase()}`,
    };
  } catch (error) {
    return { success: false, message: formatError(error) };
  }
}

// Enter an order a customer placed on WhatsApp, Instagram, Messenger or in
// person
export async function createManualOrderAction(data: ManualOrderInput) {
  const { userId } = await requireAdmin();

  try {
    const order = manualOrderSchema.parse(data);
    const orderId = await createManualOrder(order, userId);

    revalidateOrderPages(orderId);

    return { success: true, message: 'Order saved', orderId };
  } catch (error) {
    return { success: false, message: formatError(error), orderId: null };
  }
}

// Update an order's making/shipping stage, delivery method, advance and
// notes. The advance can only change while the order is unpaid.
export async function updateOrderDetails(
  orderId: string,
  data: OrderDetailsInput
) {
  await requireAdmin();

  try {
    const details = orderDetailsSchema.parse(data);
    const order = await prisma.order.findUnique({
      where: { id: orderId },
      select: { status: true, totalPrice: true, advancePaid: true },
    });
    if (!order) throw new Error('Order not found');

    const advanceChanged =
      Number(details.advancePaid) !== Number(order.advancePaid);
    if (advanceChanged && order.status !== 'PENDING') {
      throw new Error('The advance can only change on an unpaid order');
    }
    if (Number(details.advancePaid) > Number(order.totalPrice)) {
      throw new Error('The advance is more than the order total');
    }

    await prisma.order.update({
      where: { id: orderId },
      data: {
        fulfilment: details.fulfilment,
        deliveryMethod: details.deliveryMethod,
        advancePaid: details.advancePaid,
        notes: details.notes || null,
        campaignId: details.campaignId,
      },
    });

    revalidateOrderPages(orderId);

    return { success: true, message: 'Order updated' };
  } catch (error) {
    return { success: false, message: formatError(error) };
  }
}

// The admin orders list's quick view. A read, but the dialog that shows it is
// a client component, so it lives here behind requireAdmin.
export async function getOrderQuickView(orderId: string) {
  await requireAdmin();

  if (!z.string().uuid().safeParse(orderId).success) return null;

  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: {
      orderitems: { orderBy: { name: 'asc' } },
      user: { select: { name: true, email: true } },
    },
    omit: { paymentResult: true },
  });
  if (!order) return null;

  const address = (order.shippingAddress ?? {}) as Record<string, unknown>;
  const text = (key: string) =>
    typeof address[key] === 'string' && address[key]
      ? String(address[key])
      : '';
  const money = {
    totalPrice: String(order.totalPrice),
    advancePaid: String(order.advancePaid),
  };

  return {
    id: order.id,
    ref: formatOrderRef(order.id),
    invoiceNumber: order.invoiceNumber,
    source: order.source,
    status: order.status,
    fulfilment: order.fulfilment,
    deliveryMethod: order.deliveryMethod,
    paymentMethod: order.paymentMethod,
    createdAt: order.createdAt,
    paidAt: order.paidAt,
    deliveredAt: order.deliveredAt,
    customer: orderCustomerName(order),
    email: order.user?.email ?? null,
    phone: text('phone') || null,
    address: [
      text('streetAddress'),
      text('city'),
      text('postalCode'),
      text('country'),
    ]
      .filter(Boolean)
      .join(', '),
    notes: order.notes,
    items: order.orderitems.map((item) => ({
      id: item.id,
      name: item.name,
      image: item.image,
      qty: item.qty,
      price: String(item.price),
      size: item.size,
      color: item.color,
    })),
    itemsPrice: String(order.itemsPrice),
    shippingPrice: String(order.shippingPrice),
    taxPrice: String(order.taxPrice),
    ...money,
    balance: balanceDue({ status: order.status, ...money }),
  };
}

export type OrderQuickView = NonNullable<
  Awaited<ReturnType<typeof getOrderQuickView>>
>;
