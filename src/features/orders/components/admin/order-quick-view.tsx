'use client';

import { useState, useTransition } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { EyeIcon, Loader2Icon } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { cn, formatCurrency, formatDateTime, round2 } from '@/lib/utils';
import { formatPhone, phoneHref } from '@/lib/phone';
import {
  getOrderQuickView,
  OrderQuickView as QuickView,
} from '@/features/orders/actions';
import {
  DELIVERY_METHOD_LABELS,
  FULFILMENT_STAGE_LABELS,
  ORDER_SOURCE_LABELS,
} from '@/features/orders/channels';
import { paymentMethodLabel } from '@/features/checkout/payment-methods';
import { describeSelection } from '@/features/products/options';
import OrderStatusBadge from '@/features/orders/components/admin/order-status-badge';
import OrderProgress from '@/features/orders/components/admin/order-progress';

const Row = ({
  label,
  children,
  strong,
}: {
  label: string;
  children: React.ReactNode;
  strong?: boolean;
}) => (
  <>
    <dt
      className={cn(
        'text-muted-foreground',
        strong && 'font-semibold text-foreground'
      )}
    >
      {label}
    </dt>
    <dd className={cn('text-right tabular-nums', strong && 'font-semibold')}>
      {children}
    </dd>
  </>
);

const Panel = ({
  title,
  children,
  className,
}: {
  title: string;
  children: React.ReactNode;
  className?: string;
}) => (
  <section
    className={cn('space-y-2 rounded-lg border bg-muted/30 p-3', className)}
  >
    <h3 className='text-xs font-semibold tracking-wide text-muted-foreground uppercase'>
      {title}
    </h3>
    {children}
  </section>
);

const QuickViewBody = ({ order }: { order: QuickView }) => (
  <div className='space-y-4'>
    <div className='flex flex-wrap items-center gap-2'>
      <OrderStatusBadge status={order.status} />
      {(order.status === 'PENDING' || order.status === 'PAID') && (
        <span className='rounded-full bg-muted px-2.5 py-0.5 text-xs font-semibold'>
          {FULFILMENT_STAGE_LABELS[order.fulfilment]}
        </span>
      )}
    </div>

    <OrderProgress order={order} />

    <div className='grid gap-3 md:grid-cols-5'>
      <Panel
        title={`Items (${order.items.reduce((n, i) => n + i.qty, 0)})`}
        className='md:col-span-3'
      >
        <ul className='divide-y'>
          {order.items.map((item) => (
            <li key={item.id} className='flex items-center gap-3 py-2'>
              <Image
                src={item.image}
                alt=''
                width={40}
                height={40}
                className='size-10 shrink-0 rounded-md border object-cover'
              />
              <span className='min-w-0 flex-1'>
                <span className='block truncate font-medium'>{item.name}</span>
                <span className='block text-xs text-muted-foreground'>
                  {[describeSelection(item), `Qty ${item.qty}`]
                    .filter(Boolean)
                    .join(' · ')}
                </span>
              </span>
              <span className='shrink-0 tabular-nums'>
                {formatCurrency(round2(Number(item.price) * item.qty))}
              </span>
            </li>
          ))}
        </ul>
        <dl className='grid grid-cols-2 gap-y-1 border-t pt-2'>
          <Row label='Subtotal'>{formatCurrency(order.itemsPrice)}</Row>
          <Row label='Delivery'>
            {Number(order.shippingPrice) === 0
              ? 'Free'
              : formatCurrency(order.shippingPrice)}
          </Row>
          {Number(order.taxPrice) > 0 && (
            <Row label='Tax'>{formatCurrency(order.taxPrice)}</Row>
          )}
          <Row label='Total' strong>
            {formatCurrency(order.totalPrice)}
          </Row>
          {Number(order.advancePaid) > 0 && (
            <Row label='Advance received'>
              {formatCurrency(order.advancePaid)}
            </Row>
          )}
          {order.balance > 0 && (
            <Row label='Balance to collect' strong>
              {formatCurrency(order.balance)}
            </Row>
          )}
        </dl>
      </Panel>

      <div className='space-y-3 md:col-span-2'>
        <Panel title='Customer'>
          <p className='font-medium'>{order.customer}</p>
          {order.phone && (
            <a
              href={phoneHref(order.phone)}
              className='block text-brand-teal hover:underline'
            >
              {formatPhone(order.phone)}
            </a>
          )}
          {order.email && (
            <p className='truncate text-muted-foreground'>{order.email}</p>
          )}
          {order.address && (
            <p className='text-muted-foreground'>{order.address}</p>
          )}
        </Panel>
        <Panel title='Payment & delivery'>
          <p>{paymentMethodLabel(order.paymentMethod)}</p>
          <p className='text-muted-foreground'>
            {order.deliveryMethod
              ? DELIVERY_METHOD_LABELS[order.deliveryMethod]
              : 'Delivery method not set'}
          </p>
        </Panel>
      </div>
    </div>

    {order.notes && (
      <Panel title='Notes'>
        <p className='whitespace-pre-line'>{order.notes}</p>
      </Panel>
    )}

    <div className='flex justify-end'>
      <Button
        render={<Link href={`/admin/orders/${order.id}`} />}
        nativeButton={false}
      >
        Open order
      </Button>
    </div>
  </div>
);

// "Quick view" on the orders list: the order's items, customer and progress
// in a dialog, without leaving the list. Loaded when opened.
const OrderQuickView = ({
  orderId,
  orderRef,
}: {
  orderId: string;
  orderRef: string;
}) => {
  const [open, setOpen] = useState(false);
  const [order, setOrder] = useState<QuickView | null>(null);
  const [isPending, startTransition] = useTransition();
  const { toast } = useToast();

  const onOpenChange = (next: boolean) => {
    setOpen(next);
    if (!next) return;
    startTransition(async () => {
      const data = await getOrderQuickView(orderId);
      if (!data) {
        setOpen(false);
        toast({ variant: 'destructive', description: 'Order not found' });
        return;
      }
      setOrder(data);
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <Button
        variant='ghost'
        size='sm'
        onClick={() => onOpenChange(true)}
        aria-label={`Quick view of order ${orderRef}`}
      >
        <EyeIcon className='size-4' aria-hidden='true' />
      </Button>
      <DialogContent className='max-h-[90vh] overflow-y-auto sm:max-w-3xl'>
        <DialogHeader>
          <DialogTitle>Order {orderRef}</DialogTitle>
          <DialogDescription>
            {order
              ? [
                  order.invoiceNumber,
                  ORDER_SOURCE_LABELS[order.source],
                  formatDateTime(order.createdAt).dateTime,
                ]
                  .filter(Boolean)
                  .join(' · ')
              : 'Loading…'}
          </DialogDescription>
        </DialogHeader>
        {isPending || !order ? (
          <div className='flex justify-center py-10'>
            <Loader2Icon
              className='size-6 animate-spin text-muted-foreground'
              aria-label='Loading order'
            />
          </div>
        ) : (
          <QuickViewBody order={order} />
        )}
      </DialogContent>
    </Dialog>
  );
};

export default OrderQuickView;
