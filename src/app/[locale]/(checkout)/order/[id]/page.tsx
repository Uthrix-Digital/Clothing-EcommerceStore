import { getTranslations } from 'next-intl/server';
import { Metadata } from 'next';
import { getOrderById } from '@/features/orders/queries';
import { notFound } from 'next/navigation';
import OrderDetails from '@/features/orders/components/order-details';
import { OrderShippingAddress } from '@/features/checkout/types';
import { requireOrderOwner } from '@/lib/auth/guards';
import CheckoutShell from '@/features/checkout/components/checkout-shell';
import { formatOrderRef } from '@/features/orders/reference';
import TrackEvent from '@/features/analytics/components/track-event';
import { PURCHASE_WINDOW_MS } from '@/features/analytics/constants';
import { isBankTransfer } from '@/features/checkout/payment-methods';
import { getActiveBankAccounts } from '@/features/bank-accounts/queries';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('orders.details');
  return { title: t('title') };
}

const OrderDetailsPage = async (props: {
  params: Promise<{
    id: string;
  }>;
}) => {
  const { id } = await props.params;
  const t = await getTranslations();

  // Only the order's owner gets past this; admins are sent to /admin/orders/[id]
  await requireOrderOwner(id);

  const order = await getOrderById(id);
  if (!order) notFound();

  // paymentResult only holds data from removed online payment providers on
  // older orders; keep it out of the client component.
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { paymentResult, ...orderDetails } = order;

  // An unpaid bank transfer order shows where to pay (the accounts active now)
  const bankAccounts =
    isBankTransfer(order.paymentMethod) && order.status === 'PENDING'
      ? await getActiveBankAccounts()
      : [];

  // The order page is where checkout lands, so a just-placed order counts as
  // a purchase here, once per order (TrackEvent `once`). Cash on delivery:
  // this is the order, not the payment.
  const justPlaced =
    Date.now() - new Date(order.createdAt).getTime() < PURCHASE_WINDOW_MS;

  return (
    <>
      {justPlaced && (
        <TrackEvent
          once={order.id}
          event={{
            name: 'purchase',
            transactionId: order.id,
            value: Number(order.totalPrice),
            shipping: Number(order.shippingPrice),
            tax: Number(order.taxPrice),
            items: order.orderitems.map((x) => ({
              id: x.productId,
              name: x.name,
              price: Number(x.price),
              quantity: x.qty,
            })),
          }}
        />
      )}
      <CheckoutShell
        title={t('orders.details.title')}
        crumbs={[
          { label: t('common.home'), href: '/' },
          {
            label: t('orders.details.myOrders'),
            href: '/user/profile?tab=orders',
          },
          {
            label: t('orders.details.orderRef', {
              ref: formatOrderRef(order.id),
            }),
          },
        ]}
      >
        <OrderDetails
          order={{
            ...orderDetails,
            shippingAddress: order.shippingAddress as OrderShippingAddress,
          }}
          bankAccounts={bankAccounts}
        />
      </CheckoutShell>
    </>
  );
};

export default OrderDetailsPage;
