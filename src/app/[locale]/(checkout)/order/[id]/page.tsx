import { getTranslations } from 'next-intl/server';
import { Metadata } from 'next';
import { getOrderById } from '@/features/orders/queries';
import { notFound } from 'next/navigation';
import OrderDetails from '@/features/orders/components/order-details';
import { OrderShippingAddress } from '@/features/checkout/types';
import { requireOrderOwner } from '@/lib/auth/guards';
import CheckoutShell from '@/features/checkout/components/checkout-shell';
import { formatOrderRef } from '@/features/orders/reference';
import PurchaseEvent from '@/features/orders/components/purchase-event';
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

  return (
    <>
      <PurchaseEvent order={order} />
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
