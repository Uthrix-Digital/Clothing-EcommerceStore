import { Fragment } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Order } from '@/features/orders/types';
import {
  isBankTransfer,
  paymentMethodLabel,
} from '@/features/checkout/payment-methods';
import OrderActions from '@/features/orders/components/admin/order-actions';
import OrderStatusBadge from '@/features/orders/components/admin/order-status-badge';
import OrderProgress from '@/features/orders/components/admin/order-progress';
import VerifiedBadge from '@/features/users/components/verified-badge';
import { formatCurrency, formatDateTime, round2 } from '@/lib/utils';
import { formatOrderRef } from '@/features/orders/reference';
import { formatPhone, phoneHref } from '@/lib/phone';
import type { CampaignOption } from '@/features/campaigns/types';
import OrderDetailsForm from '@/features/orders/components/admin/order-details-form';
import { describeSelection } from '@/features/products/options';
import {
  balanceDue,
  ORDER_SOURCE_LABELS,
  PAYMENT_STATE_LABELS,
  paymentState,
} from '@/features/orders/channels';

// The admin's view of an order: who bought it, what, where it goes, and the
// payment workflow controls (cash on delivery, or a bank transfer whose slip
// the admin checks before marking the order paid).
const AdminOrderDetail = ({
  order,
  campaigns,
}: {
  order: Order;
  campaigns: CampaignOption[];
}) => {
  const {
    id,
    userId,
    user,
    createdAt,
    shippingAddress: address,
    orderitems,
    itemsPrice,
    shippingPrice,
    taxPrice,
    totalPrice,
    paymentMethod,
    status,
    paidAt,
    deliveredAt,
    cancelledAt,
    paymentSlip,
    slipSentOnWhatsApp,
    source,
    invoiceNumber,
    advancePaid,
    deliveryMethod,
    fulfilment,
    notes,
    enteredBy,
    campaignId,
    campaign,
  } = order;
  const balance = balanceDue(order);

  const timeline = [
    { label: 'Paid', at: paidAt },
    { label: 'Delivered', at: deliveredAt },
    { label: 'Cancelled', at: cancelledAt },
  ];

  return (
    <div className='space-y-6'>
      <div className='flex flex-wrap items-start justify-between gap-4'>
        <div className='space-y-2'>
          <h1 className='h2-bold'>Order {formatOrderRef(id)}</h1>
          <p className='text-sm text-muted-foreground'>
            {invoiceNumber && <>{invoiceNumber} · </>}
            {ORDER_SOURCE_LABELS[source]} · {formatDateTime(createdAt).dateTime}
            {enteredBy && <> · entered by {enteredBy.name}</>}
            {campaign && <> · from ad &ldquo;{campaign.name}&rdquo;</>}
          </p>
          <OrderStatusBadge status={status} />
        </div>
        <OrderActions
          orderId={id}
          status={status}
          paymentMethod={paymentMethod}
          totalPrice={totalPrice}
        />
      </div>

      <OrderProgress order={order} />

      <div className='grid items-start gap-6 lg:grid-cols-3'>
        <Card className='lg:col-span-2'>
          <CardHeader>
            <CardTitle>Items</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>PRODUCT</TableHead>
                  <TableHead className='text-right'>PRICE</TableHead>
                  <TableHead className='text-right'>QTY</TableHead>
                  <TableHead className='text-right'>TOTAL</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {orderitems.map((item) => (
                  <TableRow key={item.id ?? item.productId}>
                    <TableCell>
                      <Link
                        href={`/admin/products/${item.productId}`}
                        className='flex items-center gap-3 hover:underline'
                      >
                        <Image
                          src={item.image}
                          alt=''
                          width={40}
                          height={40}
                          className='size-10 rounded-md border object-cover'
                        />
                        <span>
                          {item.name}
                          {describeSelection(item) && (
                            <span className='block text-xs text-muted-foreground'>
                              {describeSelection(item)}
                            </span>
                          )}
                        </span>
                      </Link>
                    </TableCell>
                    <TableCell className='text-right'>
                      {formatCurrency(item.price)}
                    </TableCell>
                    <TableCell className='text-right'>{item.qty}</TableCell>
                    <TableCell className='text-right'>
                      {formatCurrency(round2(Number(item.price) * item.qty))}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            <dl className='ml-auto mt-4 grid max-w-xs grid-cols-2 gap-y-2 text-sm'>
              <dt className='text-muted-foreground'>Subtotal</dt>
              <dd className='text-right'>{formatCurrency(itemsPrice)}</dd>
              <dt className='text-muted-foreground'>Shipping</dt>
              <dd className='text-right'>
                {Number(shippingPrice) === 0
                  ? 'Free'
                  : formatCurrency(shippingPrice)}
              </dd>
              {/* No tax is charged now; only older orders carry one */}
              {Number(taxPrice) > 0 && (
                <>
                  <dt className='text-muted-foreground'>Tax</dt>
                  <dd className='text-right'>{formatCurrency(taxPrice)}</dd>
                </>
              )}
              <dt className='border-t pt-2 font-semibold'>Total</dt>
              <dd className='border-t pt-2 text-right font-semibold'>
                {formatCurrency(totalPrice)}
              </dd>
              {Number(advancePaid) > 0 && (
                <>
                  <dt className='text-muted-foreground'>Advance received</dt>
                  <dd className='text-right'>{formatCurrency(advancePaid)}</dd>
                </>
              )}
              {balance > 0 && (
                <>
                  <dt className='font-semibold'>Balance to collect</dt>
                  <dd className='text-right font-semibold'>
                    {formatCurrency(balance)}
                  </dd>
                </>
              )}
            </dl>
          </CardContent>
        </Card>

        <div className='space-y-6'>
          <Card>
            <CardHeader>
              <CardTitle>Customer</CardTitle>
            </CardHeader>
            <CardContent className='space-y-1 text-sm'>
              {userId && user ? (
                <>
                  <Link
                    href={`/admin/users/${userId}`}
                    className='font-semibold hover:underline'
                  >
                    {user.name}
                  </Link>
                  <p className='break-all text-muted-foreground'>
                    {user.email}
                  </p>
                </>
              ) : (
                <>
                  <p className='font-semibold'>{address.fullName}</p>
                  <p className='text-muted-foreground'>No account</p>
                </>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Shipping address</CardTitle>
            </CardHeader>
            <CardContent>
              <address className='flex flex-col gap-1 text-sm not-italic'>
                <span className='font-semibold'>{address.fullName}</span>
                <span>{address.streetAddress}</span>
                <span>
                  {address.city} {address.postalCode}, {address.country}
                </span>
                {address.phone ? (
                  <span className='mt-1 flex flex-wrap items-center gap-2'>
                    <a
                      href={phoneHref(address.phone)}
                      className='font-semibold text-primary hover:underline'
                    >
                      {formatPhone(address.phone)}
                    </a>
                    <VerifiedBadge verified={!!address.phoneVerified} />
                  </span>
                ) : (
                  <span className='mt-1 text-muted-foreground'>
                    No phone number on this order
                  </span>
                )}
              </address>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Payment &amp; delivery</CardTitle>
            </CardHeader>
            <CardContent>
              <dl className='grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm'>
                <dt className='text-muted-foreground'>Method</dt>
                <dd>{paymentMethodLabel(paymentMethod)}</dd>
                <dt className='text-muted-foreground'>Payment</dt>
                <dd>{PAYMENT_STATE_LABELS[paymentState(order)]}</dd>
                {isBankTransfer(paymentMethod) && (
                  <>
                    <dt className='text-muted-foreground'>Slip</dt>
                    <dd>
                      {paymentSlip ? (
                        <a
                          href={`/api/orders/${id}/payment-slip`}
                          target='_blank'
                          rel='noopener noreferrer'
                          className='font-semibold text-primary hover:underline'
                        >
                          View slip
                        </a>
                      ) : (
                        'Not uploaded'
                      )}
                    </dd>
                    <dt className='text-muted-foreground'>WhatsApp</dt>
                    <dd>
                      {slipSentOnWhatsApp
                        ? `Customer says sent (look for ${formatOrderRef(id)})`
                        : 'Not yet'}
                    </dd>
                  </>
                )}
                {timeline.map(({ label, at }) =>
                  // Cancelled only shows on cancelled orders
                  label === 'Cancelled' && !at ? null : (
                    <Fragment key={label}>
                      <dt className='text-muted-foreground'>{label}</dt>
                      <dd>{at ? formatDateTime(at).dateTime : 'No'}</dd>
                    </Fragment>
                  )
                )}
              </dl>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Progress &amp; notes</CardTitle>
            </CardHeader>
            <CardContent>
              <OrderDetailsForm
                orderId={id}
                canChangeAdvance={status === 'PENDING'}
                campaigns={campaigns}
                values={{
                  fulfilment,
                  deliveryMethod,
                  advancePaid,
                  notes: notes ?? '',
                  campaignId: campaignId ?? '',
                }}
              />
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default AdminOrderDetail;
