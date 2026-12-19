import type { FulfilmentStage } from '@/features/orders/channels';
import type { OrderStatus } from '@/features/orders/status';

// The step tracker on admin orders (quick view and order page). Payment and
// fulfilment move independently (a cash on delivery order is sent before it
// is paid), so each step is done or not on its own, and the first step not
// done is the one to work on next.
export type StepState = 'done' | 'current' | 'todo' | 'problem';

export type ProgressStep = {
  key: 'placed' | 'paid' | 'ready' | 'sent' | 'delivered';
  label: string;
  state: StepState;
  at?: Date | null;
};

type Trackable = {
  status: OrderStatus;
  fulfilment: FulfilmentStage;
  createdAt: Date;
  paidAt: Date | null;
  deliveredAt: Date | null;
};

// Stages at which the parcel is packed, or has left
const READY_STAGES: FulfilmentStage[] = [
  'READY',
  'SHIPPED',
  'AWAITING_PICKUP',
  'FAILED_DELIVERY',
];
const SENT_STAGES: FulfilmentStage[] = [
  'SHIPPED',
  'AWAITING_PICKUP',
  'FAILED_DELIVERY',
];

export function orderProgress(order: Trackable): {
  steps: ProgressStep[];
  cancelled: boolean;
} {
  const delivered = order.status === 'DELIVERED';
  const cancelled = order.status === 'CANCELLED';
  const paid = order.status === 'PAID' || delivered;

  const raw: Array<Omit<ProgressStep, 'state'> & { done: boolean }> = [
    { key: 'placed', label: 'Placed', done: true, at: order.createdAt },
    { key: 'paid', label: 'Paid', done: paid, at: order.paidAt },
    {
      key: 'ready',
      label: 'Ready to send',
      done: delivered || READY_STAGES.includes(order.fulfilment),
    },
    {
      key: 'sent',
      label:
        order.fulfilment === 'AWAITING_PICKUP' ? 'Awaiting pick-up' : 'Sent',
      done: delivered || SENT_STAGES.includes(order.fulfilment),
    },
    {
      key: 'delivered',
      label: 'Delivered',
      done: delivered,
      at: order.deliveredAt,
    },
  ];

  const next = cancelled ? -1 : raw.findIndex((step) => !step.done);
  const steps = raw.map(({ done, ...step }, index): ProgressStep => {
    // A failed delivery is the step that needs attention
    if (
      !cancelled &&
      step.key === 'sent' &&
      order.fulfilment === 'FAILED_DELIVERY' &&
      !delivered
    ) {
      return { ...step, label: 'Delivery failed', state: 'problem' };
    }
    if (done) return { ...step, state: 'done' };
    return { ...step, state: index === next ? 'current' : 'todo' };
  });

  return { steps, cancelled };
}
