import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { deleteOrder } from '@/features/orders/actions';
import {
  countOrdersAwaitingTransfer,
  getAllOrders,
} from '@/features/orders/queries';
import {
  isOrderStatus,
  ORDER_STATUS_LABELS,
  ORDER_STATUSES,
} from '@/features/orders/status';
import OrderStatusBadge from '@/features/orders/components/admin/order-status-badge';
import { cn, formatCurrency, formatDateTime, formatNumber } from '@/lib/utils';
import { formatOrderRef } from '@/features/orders/reference';
import {
  isBankTransfer,
  paymentMethodLabel,
} from '@/features/checkout/payment-methods';
import { Metadata } from 'next';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import Pagination from '@/components/shared/pagination';
import DeleteDialog from '@/components/shared/delete-dialog';
import { requireAdmin } from '@/lib/auth/guards';
import {
  CreditCard,
  PlusIcon,
  ReceiptIcon,
  ShoppingBagIcon,
  TruckIcon,
} from 'lucide-react';
import KpiCard from '@/features/dashboard/components/admin/kpi-card';
import { getActionQueue } from '@/features/dashboard/queries';
import OrderQuickView from '@/features/orders/components/admin/order-quick-view';
import {
  balanceDue,
  FULFILMENT_STAGE_LABELS,
  isFulfilmentStage,
  isOrderSource,
  ORDER_SOURCE_LABELS,
  ORDER_SOURCES,
  orderCustomerName,
  PAYMENT_STATE_LABELS,
  paymentState,
} from '@/features/orders/channels';

export const metadata: Metadata = {
  title: 'Admin Orders',
};

// The status tab for bank transfers waiting for the admin to confirm the money
const AWAITING_TRANSFER = 'awaiting-transfer';
// The status tab for every order still on its way (pending or paid)
const OPEN = 'open';

// What the admin has to check a bank transfer against
const transferProof = (order: {
  paymentSlip: string | null;
  slipSentOnWhatsApp: boolean;
}) =>
  [
    order.paymentSlip && 'Slip uploaded',
    order.slipSentOnWhatsApp && 'Slip on WhatsApp',
  ]
    .filter(Boolean)
    .join(' · ') || 'No slip yet';

const AdminOrdersPage = async (props: {
  searchParams: Promise<{
    page?: string;
    query?: string;
    status?: string;
    source?: string;
    fulfilment?: string;
  }>;
}) => {
  const {
    page = '1',
    query: searchText,
    status: statusParam,
    source: sourceParam,
    fulfilment: fulfilmentParam,
  } = await props.searchParams;
  const source = isOrderSource(sourceParam) ? sourceParam : undefined;
  const fulfilment = isFulfilmentStage(fulfilmentParam)
    ? fulfilmentParam
    : undefined;

  await requireAdmin();

  const awaitingTransfer = statusParam === AWAITING_TRANSFER;
  const open = statusParam === OPEN;
  const status = isOrderStatus(statusParam) ? statusParam : undefined;
  // The tab that is open: a status, open orders, the transfer queue, or All
  const activeTab = awaitingTransfer ? AWAITING_TRANSFER : open ? OPEN : status;

  const [orders, awaitingCount, queue] = await Promise.all([
    getAllOrders({
      page: Number(page) || 1,
      query: searchText,
      status,
      source,
      fulfilment,
      awaitingTransfer,
      open,
    }),
    countOrdersAwaitingTransfer(),
    getActionQueue(),
  ]);

  // Tabs keep the search text and go back to page 1. tabSource has no
  // default: "All channels" passes undefined, which a default would replace.
  const tabHref = (
    tabStatus: string | undefined,
    tabSource: string | undefined
  ) => {
    const params = new URLSearchParams();
    if (searchText) params.set('query', searchText);
    if (tabStatus) params.set('status', tabStatus);
    if (tabSource) params.set('source', tabSource);
    const qs = params.toString();
    return qs ? `/admin/orders?${qs}` : '/admin/orders';
  };

  const tabs: { label: string; value?: string }[] = [
    { label: 'All', value: undefined },
    { label: 'Open', value: OPEN },
    ...ORDER_STATUSES.map((s) => ({ label: ORDER_STATUS_LABELS[s], value: s })),
    {
      label: `Awaiting transfer${awaitingCount > 0 ? ` (${awaitingCount})` : ''}`,
      value: AWAITING_TRANSFER,
    },
  ];

  return (
    <div className='space-y-4'>
      <div className='flex flex-wrap items-center gap-3'>
        <h1 className='h2-bold'>Orders</h1>
        <Button
          render={<Link href='/admin/orders/create' />}
          nativeButton={false}
          size='sm'
          className='ml-auto'
        >
          <PlusIcon className='size-4' aria-hidden='true' /> New order
        </Button>
        {searchText && (
          <div>
            Filtered by <i>&quot;{searchText}&quot;</i>{' '}
            <Link href={tabHref(activeTab, source)}>
              <Button variant='outline' size='sm'>
                Remove Filter
              </Button>
            </Link>
          </div>
        )}
      </div>

      <section
        aria-label='Order figures'
        className='grid gap-3 sm:grid-cols-2 xl:grid-cols-4'
      >
        <KpiCard
          title='Open orders'
          icon={<ShoppingBagIcon className='size-4' />}
          value={formatNumber(
            queue.awaitingPayment.count + queue.toDeliver.count
          )}
          hint='Pending or paid, not delivered yet'
        />
        <KpiCard
          title='To collect'
          icon={<CreditCard className='size-4' />}
          value={formatCurrency(queue.awaitingPayment.balance, {
            cents: false,
          })}
          hint={`${formatNumber(queue.awaitingPayment.count)} unpaid orders`}
        />
        <KpiCard
          title='Bank transfers to check'
          icon={<ReceiptIcon className='size-4' />}
          value={formatNumber(queue.awaitingTransfer)}
          hint='Confirm the money before marking paid'
        />
        <KpiCard
          title='Paid, to deliver'
          icon={<TruckIcon className='size-4' />}
          value={formatNumber(queue.toDeliver.count)}
          hint={formatCurrency(queue.toDeliver.value, { cents: false })}
        />
      </section>

      <nav aria-label='Filter by status' className='flex flex-wrap gap-2'>
        {tabs.map((tab) => {
          const active = tab.value === activeTab;
          return (
            <Link
              key={tab.label}
              href={tabHref(tab.value, source)}
              aria-current={active ? 'page' : undefined}
              className={cn(
                'rounded-full border px-3 py-1 text-sm font-medium transition-colors',
                active
                  ? 'border-brand-teal bg-brand-teal text-white'
                  : 'bg-background text-muted-foreground hover:text-foreground'
              )}
            >
              {tab.label}
            </Link>
          );
        })}
      </nav>

      <nav aria-label='Filter by channel' className='flex flex-wrap gap-2'>
        {[undefined, ...ORDER_SOURCES].map((value) => {
          const active = value === source;
          return (
            <Link
              key={value ?? 'all'}
              href={tabHref(activeTab, value)}
              aria-current={active ? 'page' : undefined}
              className={cn(
                'rounded-full border px-3 py-0.5 text-xs font-medium transition-colors',
                active
                  ? 'border-brand-teal bg-brand-teal/10 text-brand-teal'
                  : 'bg-background text-muted-foreground hover:text-foreground'
              )}
            >
              {value ? ORDER_SOURCE_LABELS[value] : 'All channels'}
            </Link>
          );
        })}
      </nav>

      {fulfilment && (
        <p className='flex flex-wrap items-center gap-2 text-sm'>
          Showing open orders at the stage{' '}
          <strong>{FULFILMENT_STAGE_LABELS[fulfilment]}</strong>
          <Link
            href={tabHref(activeTab, source)}
            className='text-brand-teal hover:underline'
          >
            Show all stages
          </Link>
        </p>
      )}

      {awaitingTransfer && (
        <p className='text-sm text-muted-foreground'>
          Bank transfers waiting for you to confirm the money, oldest first.
          Search by the order number in the customer&apos;s WhatsApp message
          (e.g. #3F9A1C) or their phone number, check the amount has reached
          your bank account, then open the order and mark it paid.
        </p>
      )}

      <div className='overflow-x-auto rounded-lg border bg-background'>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>ID</TableHead>
              <TableHead>DATE</TableHead>
              <TableHead>CUSTOMER</TableHead>
              <TableHead>TOTAL</TableHead>
              <TableHead>PAYMENT</TableHead>
              <TableHead>STATUS</TableHead>
              <TableHead>ACTIONS</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {orders.data.length === 0 && (
              <TableRow>
                <TableCell
                  colSpan={7}
                  className='py-10 text-center text-muted-foreground'
                >
                  No orders found
                </TableCell>
              </TableRow>
            )}
            {orders.data.map((order) => (
              <TableRow key={order.id}>
                <TableCell>
                  <span className='font-mono'>{formatOrderRef(order.id)}</span>
                  {order.invoiceNumber && (
                    <span className='block text-xs text-muted-foreground'>
                      {order.invoiceNumber}
                    </span>
                  )}
                </TableCell>
                <TableCell>
                  {formatDateTime(order.createdAt).dateTime}
                </TableCell>
                <TableCell>
                  {orderCustomerName(order)}
                  <span className='block text-xs text-muted-foreground'>
                    {ORDER_SOURCE_LABELS[order.source]}
                  </span>
                </TableCell>
                <TableCell>
                  {formatCurrency(order.totalPrice)}
                  {balanceDue(order) > 0 && (
                    <span className='block text-xs text-muted-foreground'>
                      {formatCurrency(balanceDue(order))} to collect
                    </span>
                  )}
                </TableCell>
                <TableCell>
                  {paymentMethodLabel(order.paymentMethod)}
                  <span className='block text-xs text-muted-foreground'>
                    {PAYMENT_STATE_LABELS[paymentState(order)]}
                  </span>
                  {isBankTransfer(order.paymentMethod) && (
                    <span className='block text-xs text-muted-foreground'>
                      {transferProof(order)}
                    </span>
                  )}
                </TableCell>
                <TableCell>
                  <OrderStatusBadge status={order.status} />
                  {(order.status === 'PENDING' || order.status === 'PAID') && (
                    <span className='mt-1 block text-xs text-muted-foreground'>
                      {FULFILMENT_STAGE_LABELS[order.fulfilment]}
                    </span>
                  )}
                </TableCell>
                <TableCell className='whitespace-nowrap'>
                  <OrderQuickView
                    orderId={order.id}
                    orderRef={formatOrderRef(order.id)}
                  />
                  <Button
                    render={<Link href={`/admin/orders/${order.id}`} />}
                    nativeButton={false}
                    variant='outline'
                    size='sm'
                  >
                    Details
                  </Button>
                  {/* A paid order holds stock: cancel it before deleting */}
                  {order.status !== 'PAID' && (
                    <DeleteDialog id={order.id} action={deleteOrder} />
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      {orders.totalPages > 1 && (
        <Pagination page={Number(page) || 1} totalPages={orders.totalPages} />
      )}
    </div>
  );
};

export default AdminOrdersPage;
