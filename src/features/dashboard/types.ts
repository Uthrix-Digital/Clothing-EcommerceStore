import type { FulfilmentStage, OrderSource } from '@/features/orders/channels';

// What the admin dashboard queries return. Money is a decimal string, as
// everywhere else in the app; counts are numbers.

export type SalesTotals = {
  orders: number;
  units: number;
  // Item sales (qty × price), not counting delivery charges
  revenue: string;
  deliveryCharges: string;
  customers: number;
};

export type KpiSet = {
  current: SalesTotals;
  previous: SalesTotals;
  // Everything logged on /admin/expenses
  expenses: { current: string; previous: string };
  newCustomers: { current: number; previous: number };
  cancelled: { current: number; previous: number };
  placed: { current: number; previous: number };
  buyers: { firstTime: number; returning: number };
};

export type TrendPoint = {
  bucket: string;
  label: string;
  revenue: number;
  orders: number;
};

export type ProductPerformance = {
  productId: string;
  name: string;
  units: number;
  revenue: string;
  share: number;
};

export type CategoryPerformance = {
  categoryId: string;
  name: string;
  units: number;
  revenue: string;
  share: number;
};

export type PaymentMethodBreakdown = {
  method: string;
  orders: number;
  revenue: string;
  share: number;
};

export type SourceBreakdown = {
  source: OrderSource;
  orders: number;
  revenue: string;
  share: number;
};

export type MonthlyReportRow = {
  month: string; // 'YYYY-MM-01'
  orders: number;
  units: number;
  revenue: string;
  deliveryCharges: string;
  expenses: string;
};

// Work waiting on the team right now, whatever the period
export type ActionQueue = {
  // value: order totals; balance: what is still owed after advances
  awaitingPayment: { count: number; value: string; balance: string };
  awaitingTransfer: number;
  toDeliver: { count: number; value: string };
};

// Counters in the admin top bar, on every admin page
export type AdminCounters = {
  openOrders: number;
  awaitingTransfer: number;
  lowStock: number;
};

// Open orders (pending or paid) at one fulfilment stage
export type PipelineStage = {
  stage: FulfilmentStage;
  orders: number;
  // Of those, not paid yet
  unpaid: number;
  value: string;
};

// What sold of each product in a window: units and item revenue
export type ProductSales = { units: number; revenue: string };

// One account's buying, for the customers list
export type CustomerStats = {
  orders: number;
  spent: string;
  lastOrderAt: Date | null;
};
