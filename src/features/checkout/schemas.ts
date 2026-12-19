import { z } from 'zod';
import { PAYMENT_METHODS } from '@/features/checkout/payment-methods';
import { phoneNumber } from '@/lib/validation';

// Schema for the shipping address
// (messages are keys of the `validation` messages)
export const shippingAddressSchema = z.object({
  fullName: z.string().min(3, 'Name must be at least 3 characters'),
  streetAddress: z.string().min(3, 'Address must be at least 3 characters'),
  city: z.string().min(3, 'City must be at least 3 characters'),
  postalCode: z.string().min(3, 'Postal code must be at least 3 characters'),
  country: z.string().min(3, 'Country must be at least 3 characters'),
  lat: z.number().optional(),
  lng: z.number().optional(),
});

// The shipping step: the address plus the phone number the courier calls
// for cash on delivery. The phone is saved on the user, not in the address.
export const checkoutDetailsSchema = shippingAddressSchema.extend({
  phone: phoneNumber,
});

// The address an order keeps: a snapshot of the shipping address and of the
// customer's phone when it was placed. Orders placed before phones were
// collected have no phone.
export const orderShippingAddressSchema = shippingAddressSchema.extend({
  phone: z.string().optional(),
  phoneVerified: z.boolean().optional(),
});

// Schema for payment method
export const paymentMethodSchema = z
  .object({
    type: z.string().min(1, 'Payment method is required'),
  })
  .refine((data) => PAYMENT_METHODS.includes(data.type), {
    path: ['type'],
    message: 'Invalid payment method',
  });
