import { LOCALES } from '@/i18n/locales';
import { z } from 'zod';
import { PAYMENT_METHODS } from '@/features/checkout/payment-methods';
import { currency } from '@/lib/validation';
import { orderShippingAddressSchema } from '@/features/checkout/schemas';
import { phoneNumber } from '@/lib/validation';
import {
  DELIVERY_METHODS,
  FULFILMENT_STAGES,
  MANUAL_ORDER_SOURCES,
} from '@/features/orders/channels';
import { manualOrderTotals } from '@/features/orders/totals';
import { isValidDate } from '@/features/dashboard/period';

const paymentMethod = z
  .string()
  .refine((data) => PAYMENT_METHODS.includes(data), {
    message: 'Invalid payment method',
  });

// Schema for inserting order
export const insertOrderSchema = z.object({
  userId: z.string().min(1, 'User is required'),
  itemsPrice: currency,
  shippingPrice: currency,
  taxPrice: currency,
  totalPrice: currency,
  paymentMethod: z.string().refine((data) => PAYMENT_METHODS.includes(data), {
    message: 'Invalid payment method',
  }),
  shippingAddress: orderShippingAddressSchema,
  // Bank transfer proof (see features/checkout/bank-transfer.ts): the private
  // storage key of the uploaded slip, and whether the customer says they sent
  // the slip on WhatsApp. Cash on delivery orders have neither.
  paymentSlip: z.string().nullable().default(null),
  slipSentOnWhatsApp: z.boolean().default(false),
  // The store language the order was placed in: the receipt's language
  locale: z.enum(LOCALES).default('en'),
});

// Schema for inserting an order item
export const insertOrderItemSchema = z.object({
  productId: z.string(),
  slug: z.string(),
  image: z.string(),
  name: z.string(),
  price: currency,
  qty: z.number(),
});

// Schema for the PayPal paymentResult
export const paymentResultSchema = z.object({
  id: z.string(),
  status: z.string(),
  email_address: z.string(),
  pricePaid: z.string(),
});

const optionalText = (max: number) =>
  z.string().trim().max(max).optional().default('');

// The Meta ad campaign that brought the order in ('' = none)
const optionalCampaign = z
  .string()
  .uuid()
  .or(z.literal(''))
  .nullish()
  .transform((value) => value || null);

// One line of an order entered in the admin: a catalogue product at the
// price agreed with the customer, with the size and colour they asked for
export const manualOrderItemSchema = z.object({
  productId: z.string().uuid('Choose a product'),
  qty: z.coerce
    .number()
    .int('Whole numbers only')
    .min(1, 'At least 1')
    .max(999, 'Too many'),
  price: currency,
  size: optionalText(60),
  color: optionalText(60),
});

// An order a customer placed on WhatsApp, Instagram, Messenger or in person,
// entered by an admin (/admin/orders/create)
export const manualOrderSchema = z
  .object({
    source: z.enum(MANUAL_ORDER_SOURCES),
    // The day the customer ordered, in the business time zone
    orderDate: z.string().refine(isValidDate, 'Pick the order date'),
    customerName: z.string().trim().min(2, 'Enter the customer name').max(120),
    phone: phoneNumber,
    streetAddress: z.string().trim().min(3, 'Enter the address').max(300),
    city: z.string().trim().min(2, 'Enter the city').max(80),
    items: z.array(manualOrderItemSchema).min(1, 'Add at least one item'),
    deliveryCharge: currency,
    deliveryMethod: z.enum(DELIVERY_METHODS),
    paymentMethod,
    // Received so far; the rest is the balance to collect
    advancePaid: currency,
    // Fully paid already (takes stock), and already delivered
    markPaid: z.boolean().default(false),
    markDelivered: z.boolean().default(false),
    fulfilment: z.enum(FULFILMENT_STAGES).default('NEW'),
    notes: optionalText(1000),
    campaignId: optionalCampaign,
  })
  .superRefine((order, ctx) => {
    const { totalPrice } = manualOrderTotals(order.items, order.deliveryCharge);
    if (Number(order.advancePaid) > totalPrice) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['advancePaid'],
        message: 'The advance is more than the order total',
      });
    }
    if (order.markDelivered && !order.markPaid) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['markDelivered'],
        message: 'A delivered order must be paid first',
      });
    }
  });

// What an admin can change on an order after it is entered
export const orderDetailsSchema = z.object({
  fulfilment: z.enum(FULFILMENT_STAGES),
  deliveryMethod: z.enum(DELIVERY_METHODS).nullable(),
  advancePaid: currency,
  notes: optionalText(1000),
  campaignId: optionalCampaign,
});
