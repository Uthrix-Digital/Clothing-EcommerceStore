import { z } from 'zod';
import {
  insertOrderItemSchema,
  insertOrderSchema,
  manualOrderSchema,
  orderDetailsSchema,
} from '@/features/orders/schemas';
import type { OrderStatus } from '@/features/orders/status';
import type {
  DeliveryMethod,
  FulfilmentStage,
  OrderSource,
} from '@/features/orders/channels';

export type OrderItem = z.infer<typeof insertOrderItemSchema> & {
  id?: string;
  size?: string | null;
  color?: string | null;
};

export type ManualOrderInput = z.input<typeof manualOrderSchema>;
export type ManualOrder = z.output<typeof manualOrderSchema>;
export type OrderDetailsInput = z.input<typeof orderDetailsSchema>;

export type Order = Omit<
  z.infer<typeof insertOrderSchema>,
  'userId' | 'locale'
> & {
  id: string;
  // 'en' | 'si' (a plain string column)
  locale: string;
  // Null for an entered order with no customer account
  userId: string | null;
  source: OrderSource;
  invoiceNumber: string | null;
  advancePaid: string;
  deliveryMethod: DeliveryMethod | null;
  fulfilment: FulfilmentStage;
  notes: string | null;
  enteredBy?: { name: string } | null;
  campaignId: string | null;
  campaign?: { name: string } | null;
  createdAt: Date;
  status: OrderStatus;
  cancelledAt: Date | null;
  paidAt: Date | null;
  deliveredAt: Date | null;
  orderitems: OrderItem[];
  user: { name: string; email: string } | null;
};

// A website order emailed to its customer (purchase receipt)
export type ReceiptOrder = Omit<
  Order,
  | 'user'
  | 'source'
  | 'invoiceNumber'
  | 'advancePaid'
  | 'deliveryMethod'
  | 'fulfilment'
  | 'notes'
  | 'enteredBy'
  | 'campaignId'
  | 'campaign'
> & { user: { name: string; email: string } };

// A product the admin can put on an entered order
export type ProductOption = {
  id: string;
  name: string;
  price: string;
  stock: number;
  // What the store offers for it (empty when switched off)
  sizes: string[];
  colors: string[];
};
