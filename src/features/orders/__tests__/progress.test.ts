import { describe, expect, it } from '@jest/globals';
import { orderProgress } from '@/features/orders/progress';

const base = {
  createdAt: new Date('2026-12-01T10:00:00Z'),
  paidAt: null,
  deliveredAt: null,
};

const states = (order: Parameters<typeof orderProgress>[0]) =>
  orderProgress(order).steps.map((step) => `${step.key}:${step.state}`);

describe('orderProgress', () => {
  it('starts a new pending order at payment', () => {
    expect(states({ ...base, status: 'PENDING', fulfilment: 'NEW' })).toEqual([
      'placed:done',
      'paid:current',
      'ready:todo',
      'sent:todo',
      'delivered:todo',
    ]);
  });

  it('shows a cash on delivery order sent before it is paid', () => {
    expect(
      states({ ...base, status: 'PENDING', fulfilment: 'SHIPPED' })
    ).toEqual([
      'placed:done',
      'paid:current',
      'ready:done',
      'sent:done',
      'delivered:todo',
    ]);
  });

  it('moves a paid order on to packing', () => {
    expect(
      states({
        ...base,
        status: 'PAID',
        fulfilment: 'IN_PRODUCTION',
        paidAt: new Date(),
      })
    ).toEqual([
      'placed:done',
      'paid:done',
      'ready:current',
      'sent:todo',
      'delivered:todo',
    ]);
  });

  it('marks every step done once delivered', () => {
    const { steps, cancelled } = orderProgress({
      ...base,
      status: 'DELIVERED',
      fulfilment: 'NEW',
    });
    expect(cancelled).toBe(false);
    expect(steps.every((step) => step.state === 'done')).toBe(true);
  });

  it('flags a failed delivery', () => {
    const sent = orderProgress({
      ...base,
      status: 'PAID',
      fulfilment: 'FAILED_DELIVERY',
    }).steps.find((step) => step.key === 'sent');
    expect(sent).toMatchObject({ state: 'problem', label: 'Delivery failed' });
  });

  it('names the pick-up step for pick-up orders', () => {
    const sent = orderProgress({
      ...base,
      status: 'PAID',
      fulfilment: 'AWAITING_PICKUP',
    }).steps.find((step) => step.key === 'sent');
    expect(sent).toMatchObject({ state: 'done', label: 'Awaiting pick-up' });
  });

  it('has no next step on a cancelled order', () => {
    const { steps, cancelled } = orderProgress({
      ...base,
      status: 'CANCELLED',
      fulfilment: 'NEW',
    });
    expect(cancelled).toBe(true);
    expect(steps.some((step) => step.state === 'current')).toBe(false);
  });
});
