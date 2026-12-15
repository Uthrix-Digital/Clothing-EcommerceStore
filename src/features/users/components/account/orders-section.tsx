import { useSelectionLabels } from '@/features/bag/use-selection-labels';
import { usePaymentMethodLabel } from '@/features/checkout/use-payment-method-label';
import { useFormatter, useTranslations } from 'next-intl';
import Image from 'next/image';
import { Link } from '@/i18n/navigation';
import {
  ArrowRightIcon,
  CheckCircle2Icon,
  ClockIcon,
  PackageIcon,
  TruckIcon,
} from 'lucide-react';
import Pagination from '@/components/shared/pagination';
import AccountCard, {
  primaryButtonClass,
} from '@/features/users/components/account/account-card';
import { ShippingAddress } from '@/features/checkout/types';
import { OrderItem } from '@/features/orders/types';
import {
  isDeliveredStatus,
  isPaidStatus,
  type OrderStatus,
} from '@/features/orders/status';
import { cn, formatCurrency } from '@/lib/utils';
import { describeSelection } from '@/features/products/options';
import { formatOrderRef } from '@/features/orders/reference';

type AccountOrder = {
  id: string;
  createdAt: Date;
  totalPrice: string;
  itemsPrice: string;
  shippingPrice: string;
  taxPrice: string;
  paymentMethod: string;
  shippingAddress: unknown;
  status: OrderStatus;
  paidAt: Date | null;
  deliveredAt: Date | null;
  orderitems: OrderItem[];
};

const StatusBadge = ({
  done,
  doneLabel,
  pendingLabel,
  date,
}: {
  done: boolean;
  doneLabel: string;
  pendingLabel: string;
  date: Date | null;
}) => {
  const format = useFormatter();
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold',
        done
          ? 'bg-brand-green/10 text-[#1b8a09]'
          : 'bg-brand-orange/10 text-[#b85d0c]'
      )}
      title={
        done && date
          ? format.dateTime(new Date(date), {
              dateStyle: 'medium',
              timeStyle: 'short',
            })
          : undefined
      }
    >
      {done ? (
        <CheckCircle2Icon className='size-3.5' aria-hidden='true' />
      ) : (
        <ClockIcon className='size-3.5' aria-hidden='true' />
      )}
      {done ? doneLabel : pendingLabel}
    </span>
  );
};

const Stat = ({ label, value }: { label: string; value: string }) => (
  <div className='flex min-w-0 flex-col justify-between rounded-xl bg-brand-teal/5 px-3 py-2.5 sm:px-4 sm:py-3'>
    <p className='text-[10px] font-semibold uppercase leading-tight tracking-wide text-brand-gray sm:text-xs'>
      {label}
    </p>
    <p className='mt-1 truncate font-price text-base font-bold text-brand-ink sm:text-2xl'>
      {value}
    </p>
  </div>
);

const OrderCard = ({ order }: { order: AccountOrder }) => {
  const address = order.shippingAddress as ShippingAddress;
  const itemCount = order.orderitems.reduce((n, i) => n + i.qty, 0);
  const t = useTranslations('account.orders');
  const format = useFormatter();
  const tc = useTranslations('checkout');
  const methodLabel = usePaymentMethodLabel();
  const selectionLabels = useSelectionLabels();

  return (
    <article className='overflow-hidden rounded-xl border border-brand-line'>
      <header className='flex flex-wrap items-center justify-between gap-3 bg-[#f7f7f6] px-4 py-3'>
        <div className='flex flex-wrap items-center gap-x-6 gap-y-1 text-sm'>
          <div>
            <span className='text-brand-gray'>{t('order')} </span>
            <span className='font-bold text-brand-ink'>
              {formatOrderRef(order.id)}
            </span>
          </div>
          <div className='text-brand-body'>
            {format.dateTime(new Date(order.createdAt), {
              dateStyle: 'medium',
            })}
          </div>
          <div className='text-brand-body'>
            {t('items', { count: itemCount })}
          </div>
        </div>
        <div className='flex flex-wrap gap-2'>
          {order.status === 'CANCELLED' ? (
            <span className='inline-flex items-center rounded-full bg-brand-red/10 px-3 py-1 text-xs font-bold text-brand-red'>
              {t('cancelled')}
            </span>
          ) : (
            <>
              <StatusBadge
                done={isPaidStatus(order.status)}
                doneLabel={t('paid')}
                pendingLabel={t('payOnDelivery')}
                date={order.paidAt}
              />
              <StatusBadge
                done={isDeliveredStatus(order.status)}
                doneLabel={t('delivered')}
                pendingLabel={t('onItsWay')}
                date={order.deliveredAt}
              />
            </>
          )}
        </div>
      </header>

      <ul className='divide-y divide-brand-line px-4'>
        {order.orderitems.map((item) => (
          <li
            key={item.id ?? item.productId}
            className='flex items-center gap-4 py-3'
          >
            <Image
              src={item.image}
              alt=''
              width={56}
              height={56}
              className='size-14 shrink-0 rounded-lg border border-brand-line object-cover'
            />
            <div className='min-w-0 flex-1'>
              <Link
                href={`/product/${item.slug}`}
                className='line-clamp-1 font-semibold text-brand-ink hover:text-brand-teal'
              >
                {item.name}
              </Link>
              <p className='text-sm text-brand-gray'>
                {[
                  describeSelection(item, selectionLabels),
                  `${item.qty} × ${formatCurrency(item.price)}`,
                ]
                  .filter(Boolean)
                  .join(' · ')}
              </p>
            </div>
            <p className='font-semibold text-brand-ink'>
              {formatCurrency(Number(item.price) * item.qty)}
            </p>
          </li>
        ))}
      </ul>

      <footer className='grid gap-4 border-t border-brand-line px-4 py-4 text-sm sm:grid-cols-2 xl:grid-cols-[1fr_240px_auto] xl:items-end'>
        <div>
          <p className='mb-1 flex items-center gap-1.5 font-semibold text-brand-ink'>
            <TruckIcon className='size-4' aria-hidden='true' /> {t('shipTo')}
          </p>
          <p className='text-brand-body'>
            {address.fullName}, {address.streetAddress}, {address.city}{' '}
            {address.postalCode}, {address.country}
          </p>
        </div>
        <dl className='grid grid-cols-[auto_1fr] gap-x-4 gap-y-0.5 text-brand-body'>
          <dt>{t('payment')}</dt>
          <dd className='whitespace-nowrap text-right text-brand-ink'>
            {methodLabel(order.paymentMethod)}
          </dd>
          <dt>{tc('shipping')}</dt>
          <dd className='text-right'>
            {Number(order.shippingPrice) === 0
              ? tc('free')
              : formatCurrency(order.shippingPrice)}
          </dd>
          {Number(order.taxPrice) > 0 && (
            <>
              <dt>{tc('tax')}</dt>
              <dd className='text-right'>{formatCurrency(order.taxPrice)}</dd>
            </>
          )}
          <dt className='font-bold text-brand-ink'>{tc('total')}</dt>
          <dd className='text-right font-bold text-brand-ink'>
            {formatCurrency(order.totalPrice)}
          </dd>
        </dl>
        <Link
          href={`/order/${order.id}`}
          className='inline-flex items-center gap-1.5 justify-self-start font-semibold text-brand-teal hover:underline sm:col-span-2 xl:col-span-1 xl:justify-self-end'
        >
          {t('details')}{' '}
          <ArrowRightIcon className='size-4' aria-hidden='true' />
        </Link>
      </footer>
    </article>
  );
};

const OrdersSection = ({
  orders,
  page,
  totalPages,
  stats,
}: {
  orders: AccountOrder[];
  page: number;
  totalPages: number;
  stats: { total: number; inProgress: number; totalSpent: string };
}) => {
  const t = useTranslations('account.orders');
  return (
    <AccountCard
      id='orders'
      icon={PackageIcon}
      title={t('title')}
      description={t('description')}
    >
      <div className='mb-6 grid grid-cols-3 gap-2 sm:gap-3'>
        <Stat label={t('stats.orders')} value={String(stats.total)} />
        <Stat label={t('stats.inProgress')} value={String(stats.inProgress)} />
        <Stat
          label={t('stats.totalPaid')}
          value={formatCurrency(stats.totalSpent)}
        />
      </div>

      {orders.length === 0 ? (
        <div className='flex flex-col items-center gap-4 rounded-xl border border-dashed border-brand-line px-6 py-12 text-center'>
          <PackageIcon className='size-10 text-brand-gray' aria-hidden='true' />
          <div>
            <p className='font-semibold text-brand-ink'>{t('empty')}</p>
            <p className='text-sm text-brand-body'>{t('emptyHint')}</p>
          </div>
          <Link href='/search' className={primaryButtonClass}>
            {t('startShopping')}
          </Link>
        </div>
      ) : (
        <div className='flex flex-col gap-4'>
          {orders.map((order) => (
            <OrderCard key={order.id} order={order} />
          ))}
          {totalPages > 1 && (
            <div className='flex justify-center pt-2'>
              <Pagination page={page} totalPages={totalPages} />
            </div>
          )}
        </div>
      )}
    </AccountCard>
  );
};

export default OrdersSection;
