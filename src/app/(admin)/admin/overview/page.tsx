import Link from 'next/link';
import { Metadata } from 'next';
import {
  AlertTriangleIcon,
  BadgeDollarSign,
  BanknoteIcon,
  CreditCard,
  PackageIcon,
  ReceiptIcon,
  RepeatIcon,
  ShoppingBagIcon,
  TrendingUpIcon,
  TruckIcon,
  UserPlusIcon,
  WalletIcon,
  XCircleIcon,
} from 'lucide-react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { requireAdmin } from '@/lib/auth/guards';
import { cn, formatCurrency, formatDateTime, formatNumber } from '@/lib/utils';
import { getOrderSummary } from '@/features/orders/queries';
import OrderStatusBadge from '@/features/orders/components/admin/order-status-badge';
import { LOW_STOCK_THRESHOLD } from '@/features/products/constants';
import { paymentMethodLabel } from '@/features/checkout/payment-methods';
import {
  ORDER_SOURCE_LABELS,
  orderCustomerName,
} from '@/features/orders/channels';
import {
  getActionQueue,
  getAdminCounters,
  getFulfilmentPipeline,
  getCategoryBreakdown,
  getKpis,
  getMonthlyReport,
  getPaymentMethodBreakdown,
  getSalesTrend,
  getSourceBreakdown,
  getTopProducts,
} from '@/features/dashboard/queries';
import {
  formatPeriodRange,
  parsePeriod,
  PeriodParams,
} from '@/features/dashboard/period';
import {
  averageOrderValue,
  formatPercent,
  percentChange,
  profit,
  ratio,
  toNumber,
} from '@/features/dashboard/metrics';
import { getAdsSummary } from '@/features/campaigns/queries';
import AdsSummaryCard from '@/features/campaigns/components/admin/ads-summary-card';
import KpiCard from '@/features/dashboard/components/admin/kpi-card';
import PeriodPicker from '@/features/dashboard/components/admin/period-picker';
import TrendChart from '@/features/dashboard/components/admin/trend-chart';
import ShareList from '@/features/dashboard/components/admin/share-list';
import TopProductsTable from '@/features/dashboard/components/admin/top-products-table';
import MonthlyReportTable from '@/features/dashboard/components/admin/monthly-report-table';
import FulfilmentPipeline from '@/features/dashboard/components/admin/fulfilment-pipeline';

export const metadata: Metadata = {
  title: 'Admin Dashboard',
};

const BASE_PATH = '/admin/overview';

const money = (value: number | string | null) =>
  formatCurrency(value, { cents: false });

// A "needs attention" tile that links to the list to work through
const QueueTile = ({
  href,
  icon,
  title,
  count,
  detail,
}: {
  href: string;
  icon: React.ReactNode;
  title: string;
  count: number;
  detail?: string;
}) => (
  <Link
    href={href}
    className={cn(
      'flex items-center gap-3 rounded-lg border bg-background p-3 transition-colors hover:border-brand-teal',
      count > 0 && 'border-brand-orange/50'
    )}
  >
    <span className='text-muted-foreground' aria-hidden='true'>
      {icon}
    </span>
    <span className='min-w-0'>
      <span className='block text-sm font-medium'>{title}</span>
      <span className='block text-xs text-muted-foreground'>
        <span className='font-semibold text-foreground'>
          {formatNumber(count)}
        </span>
        {detail ? ` · ${detail}` : ''}
      </span>
    </span>
  </Link>
);

const AdminOverviewPage = async (props: {
  searchParams: Promise<PeriodParams & { year?: string }>;
}) => {
  await requireAdmin();

  const params = await props.searchParams;
  const period = parsePeriod(params);
  const periodYear =
    Number(period.endDate.slice(0, 4)) -
    (period.endDate.endsWith('-01-01') ? 1 : 0);
  const year = /^\d{4}$/.test(params.year ?? '')
    ? Number(params.year)
    : periodYear;

  const [
    kpis,
    trend,
    topProducts,
    categories,
    paymentMethods,
    sources,
    ads,
    monthly,
    queue,
    summary,
    pipeline,
    counters,
  ] = await Promise.all([
    getKpis(period),
    getSalesTrend(period),
    getTopProducts(period),
    getCategoryBreakdown(period),
    getPaymentMethodBreakdown(period),
    getSourceBreakdown(period),
    getAdsSummary(period),
    getMonthlyReport(year),
    getActionQueue(),
    getOrderSummary(),
    getFulfilmentPipeline(),
    getAdminCounters(),
  ]);

  const { current, previous } = kpis;
  const revenue = toNumber(current.revenue);
  const prevRevenue = toNumber(previous.revenue);
  const aov = averageOrderValue(revenue, current.orders);
  const prevAov = averageOrderValue(prevRevenue, previous.orders);
  const cancelRate = ratio(kpis.cancelled.current, kpis.placed.current);
  const prevCancelRate = ratio(kpis.cancelled.previous, kpis.placed.previous);
  const buyers = kpis.buyers.firstTime + kpis.buyers.returning;
  const net = profit(revenue, toNumber(kpis.expenses.current));
  const prevNet = profit(prevRevenue, toNumber(kpis.expenses.previous));
  const collected = revenue + toNumber(current.deliveryCharges);
  const prevCollected = prevRevenue + toNumber(previous.deliveryCharges);
  const change = (a: number | null, b: number | null) =>
    a === null || b === null ? null : percentChange(a, b);

  return (
    <div className='space-y-6'>
      <header className='flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between'>
        <div>
          <h1 className='h2-bold'>Dashboard</h1>
          <p className='text-xs text-muted-foreground'>
            {period.label}: {formatPeriodRange(period)}
          </p>
        </div>
        <PeriodPicker period={period} basePath={BASE_PATH} />
      </header>

      <section
        aria-label='Needs attention'
        className='grid gap-3 sm:grid-cols-2 xl:grid-cols-4'
      >
        <QueueTile
          href='/admin/orders?status=PENDING'
          icon={<CreditCard className='size-5' />}
          title='Awaiting payment'
          count={queue.awaitingPayment.count}
          detail={`${money(queue.awaitingPayment.balance)} to collect`}
        />
        <QueueTile
          href='/admin/orders?status=awaiting-transfer'
          icon={<ReceiptIcon className='size-5' />}
          title='Bank transfers to check'
          count={queue.awaitingTransfer}
        />
        <QueueTile
          href='/admin/orders?status=PAID'
          icon={<TruckIcon className='size-5' />}
          title='Paid, to deliver'
          count={queue.toDeliver.count}
          detail={money(queue.toDeliver.value)}
        />
        <QueueTile
          href='/admin/products?stock=low'
          icon={<AlertTriangleIcon className='size-5' />}
          title='Low on stock'
          count={counters.lowStock}
          detail={`${LOW_STOCK_THRESHOLD} or fewer left`}
        />
      </section>

      <div className='grid gap-4 xl:grid-cols-12'>
        <Card className='xl:col-span-8'>
          <CardHeader className='flex flex-row items-center justify-between space-y-0'>
            <div className='space-y-1'>
              <CardTitle>Open orders by stage</CardTitle>
              <CardDescription>
                Where every pending or paid order is right now
              </CardDescription>
            </div>
            <Link
              href='/admin/orders?status=open'
              className='text-sm font-medium text-brand-teal hover:underline'
            >
              View all
            </Link>
          </CardHeader>
          <CardContent>
            <FulfilmentPipeline stages={pipeline} />
          </CardContent>
        </Card>
        <Card className='xl:col-span-4'>
          <CardHeader>
            <CardTitle>Where orders come from</CardTitle>
            <CardDescription>Sales by channel, this period</CardDescription>
          </CardHeader>
          <CardContent>
            <ShareList
              empty='No sales in this period'
              rows={sources.map((row) => ({
                key: row.source,
                label: ORDER_SOURCE_LABELS[row.source],
                value: money(row.revenue),
                detail: `${formatNumber(row.orders)} orders`,
                share: row.share,
              }))}
            />
          </CardContent>
        </Card>
      </div>

      <div className='grid items-start gap-4 xl:grid-cols-12'>
        <section
          aria-label='Key figures'
          className='grid content-start gap-3 sm:grid-cols-2 lg:grid-cols-4 xl:col-span-4 xl:grid-cols-2'
        >
          <KpiCard
            title='Revenue'
            icon={<BadgeDollarSign className='size-4' />}
            value={money(current.revenue)}
            change={percentChange(revenue, prevRevenue)}
            hint='Item sales on paid orders'
          />
          <KpiCard
            title='Net profit'
            icon={<TrendingUpIcon className='size-4' />}
            value={money(net.net)}
            change={change(net.net, prevNet.net)}
            hint={`${formatPercent(net.margin)} margin`}
          />
          <KpiCard
            title='Expenses'
            icon={<WalletIcon className='size-4' />}
            value={money(kpis.expenses.current)}
            change={percentChange(
              toNumber(kpis.expenses.current),
              toNumber(kpis.expenses.previous)
            )}
            goodWhen='down'
            hint='Logged on the Expenses page'
          />
          <KpiCard
            title='Orders'
            icon={<CreditCard className='size-4' />}
            value={formatNumber(current.orders)}
            change={percentChange(current.orders, previous.orders)}
            hint={`${formatNumber(current.customers)} customers`}
          />
          <KpiCard
            title='Average order value'
            icon={<ReceiptIcon className='size-4' />}
            value={money(aov)}
            change={change(aov, prevAov)}
          />
          <KpiCard
            title='Units sold'
            icon={<PackageIcon className='size-4' />}
            value={formatNumber(current.units)}
            change={percentChange(current.units, previous.units)}
          />
          <KpiCard
            title='Delivery charges'
            icon={<TruckIcon className='size-4' />}
            value={money(current.deliveryCharges)}
            change={percentChange(
              toNumber(current.deliveryCharges),
              toNumber(previous.deliveryCharges)
            )}
            hint='Collected on paid orders'
          />
          <KpiCard
            title='New sign-ups'
            icon={<UserPlusIcon className='size-4' />}
            value={formatNumber(kpis.newCustomers.current)}
            change={percentChange(
              kpis.newCustomers.current,
              kpis.newCustomers.previous
            )}
          />
          <KpiCard
            title='Returning buyers'
            icon={<RepeatIcon className='size-4' />}
            value={formatPercent(ratio(kpis.buyers.returning, buyers))}
            hint={`${formatNumber(kpis.buyers.returning)} of ${formatNumber(buyers)} bought before`}
          />
          <KpiCard
            title='Cancellation rate'
            icon={<XCircleIcon className='size-4' />}
            value={formatPercent(cancelRate, 1)}
            change={change(cancelRate, prevCancelRate)}
            goodWhen='down'
            hint={`${formatNumber(kpis.cancelled.current)} of ${formatNumber(kpis.placed.current)} placed`}
          />
          <KpiCard
            title='Total collected'
            icon={<BanknoteIcon className='size-4' />}
            value={money(collected)}
            change={percentChange(collected, prevCollected)}
            hint='Item sales + delivery on paid orders'
          />
          <KpiCard
            title='Orders placed'
            icon={<ShoppingBagIcon className='size-4' />}
            value={formatNumber(kpis.placed.current)}
            change={percentChange(kpis.placed.current, kpis.placed.previous)}
            hint='Every order made, paid or not'
          />
        </section>
        <div className='grid gap-4 xl:col-span-8'>
          <Card>
            <CardHeader>
              <CardTitle>Revenue by {period.bucket}</CardTitle>
            </CardHeader>
            <CardContent>
              <TrendChart data={trend} metric='revenue' />
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Orders by {period.bucket}</CardTitle>
            </CardHeader>
            <CardContent>
              <TrendChart data={trend} metric='orders' />
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Both columns stretch to the taller one, and each column's last card
          grows to fill it, so the row never ends with a gap */}
      <div className='grid gap-4 xl:grid-cols-12'>
        <div className='flex flex-col gap-4 xl:col-span-8'>
          <Card>
            <CardHeader>
              <CardTitle>Best sellers</CardTitle>
              <CardDescription>Top 10 by units sold</CardDescription>
            </CardHeader>
            <CardContent>
              <TopProductsTable rows={topProducts} />
            </CardContent>
          </Card>
          <Card className='flex-1'>
            <CardHeader className='flex flex-row items-center justify-between'>
              <CardTitle>Recent orders</CardTitle>
              <Link
                href='/admin/orders'
                className='text-sm font-medium text-brand-teal hover:underline'
              >
                View all
              </Link>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>CUSTOMER</TableHead>
                    <TableHead>DATE</TableHead>
                    <TableHead>TOTAL</TableHead>
                    <TableHead>STATUS</TableHead>
                    <TableHead>ACTIONS</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {summary.latestSales.map((order) => (
                    <TableRow key={order.id}>
                      <TableCell>{orderCustomerName(order)}</TableCell>
                      <TableCell>
                        {formatDateTime(order.createdAt).dateOnly}
                      </TableCell>
                      <TableCell>{formatCurrency(order.totalPrice)}</TableCell>
                      <TableCell>
                        <OrderStatusBadge status={order.status} />
                      </TableCell>
                      <TableCell>
                        <Link
                          href={`/admin/orders/${order.id}`}
                          className='hover:underline'
                        >
                          Details
                        </Link>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>
        <div className='flex flex-col gap-4 xl:col-span-4'>
          <AdsSummaryCard summary={ads} />
          <Card>
            <CardHeader>
              <CardTitle>Revenue by category</CardTitle>
            </CardHeader>
            <CardContent>
              <ShareList
                empty='No sales in this period'
                rows={categories.map((row) => ({
                  key: row.categoryId,
                  label: row.name,
                  value: money(row.revenue),
                  share: row.share,
                }))}
              />
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Orders by payment method</CardTitle>
            </CardHeader>
            <CardContent>
              <ShareList
                empty='No sales in this period'
                rows={paymentMethods.map((row) => ({
                  key: row.method,
                  label: paymentMethodLabel(row.method),
                  value: `${formatNumber(row.orders)} orders`,
                  detail: money(row.revenue),
                  share: row.share,
                }))}
              />
            </CardContent>
          </Card>
          <Card className='flex-1'>
            <CardHeader>
              <CardTitle className='flex items-center gap-2'>
                <AlertTriangleIcon
                  className='size-5 text-brand-orange'
                  aria-hidden='true'
                />
                Low stock
              </CardTitle>
              <p className='text-sm text-muted-foreground'>
                {LOW_STOCK_THRESHOLD} or fewer left
              </p>
            </CardHeader>
            <CardContent>
              {summary.lowStock.length === 0 ? (
                <p className='text-sm text-muted-foreground'>
                  Every product is well stocked
                </p>
              ) : (
                <ul className='divide-y'>
                  {summary.lowStock.map((product) => (
                    <li
                      key={product.id}
                      className='flex items-center justify-between gap-4 py-2 text-sm'
                    >
                      <Link
                        href={`/admin/products/${product.id}`}
                        className='truncate hover:underline'
                      >
                        {product.name}
                      </Link>
                      <span
                        className={
                          product.stock <= 0
                            ? 'font-semibold text-brand-red'
                            : 'font-semibold'
                        }
                      >
                        {product.stock <= 0 ? 'Out of stock' : product.stock}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      <Card>
        <CardHeader className='flex flex-row flex-wrap items-center justify-between gap-2 space-y-0'>
          <CardTitle>Monthly report, {year}</CardTitle>
          <nav aria-label='Report year' className='flex gap-2 text-sm'>
            {[year - 1, year + 1].map((y) => (
              <Link
                key={y}
                href={`${BASE_PATH}?${new URLSearchParams({
                  ...(params.range ? { range: params.range } : {}),
                  ...(params.from ? { from: params.from } : {}),
                  ...(params.to ? { to: params.to } : {}),
                  year: String(y),
                })}`}
                className='rounded-full border px-3 py-1 hover:border-brand-teal'
              >
                {y < year ? `← ${y}` : `${y} →`}
              </Link>
            ))}
          </nav>
        </CardHeader>
        <CardContent>
          <MonthlyReportTable rows={monthly} />
        </CardContent>
      </Card>
    </div>
  );
};

export default AdminOverviewPage;
