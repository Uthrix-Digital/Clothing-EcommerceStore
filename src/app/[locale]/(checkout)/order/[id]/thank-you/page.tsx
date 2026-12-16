import { getTranslations } from 'next-intl/server';
import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { CircleCheck } from 'lucide-react';
import { Link } from '@/i18n/navigation';
import { requireOrderOwner } from '@/lib/auth/guards';
import { getOrderById } from '@/features/orders/queries';
import { formatOrderRef } from '@/features/orders/reference';
import CheckoutShell from '@/features/checkout/components/checkout-shell';
import PurchaseEvent from '@/features/orders/components/purchase-event';
import {
  isBankTransfer,
  isOfferedPaymentMethod,
  paymentMethodLabel,
} from '@/features/checkout/payment-methods';
import { formatCurrency } from '@/lib/utils';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('orders.thankYou');
  return { title: t('metaTitle') };
}

// Where checkout lands after Place order: thanks the customer, gives the
// order number and sends them on to the order details page.
const ThankYouPage = async (props: { params: Promise<{ id: string }> }) => {
  const { id } = await props.params;

  // Only the order's owner gets past this; admins are sent to /admin/orders/[id]
  await requireOrderOwner(id);

  const order = await getOrderById(id);
  if (!order) notFound();

  const t = await getTranslations();
  const ref = formatOrderRef(order.id);
  const total = formatCurrency(order.totalPrice);
  const bankTransfer = isBankTransfer(order.paymentMethod);
  const method = isOfferedPaymentMethod(order.paymentMethod)
    ? t(`checkout.methods.${order.paymentMethod}.label`)
    : paymentMethodLabel(order.paymentMethod);

  return (
    <>
      <PurchaseEvent order={order} />
      <CheckoutShell
        title={t('orders.thankYou.title')}
        crumbs={[
          { label: t('common.home'), href: '/' },
          { label: t('orders.thankYou.crumb') },
        ]}
      >
        <section className='mx-auto flex w-full max-w-2xl flex-col items-center gap-6 rounded-2xl border border-brand-line bg-white px-5 py-10 text-center md:px-10 md:py-14'>
          <span className='flex size-20 items-center justify-center rounded-full bg-brand-teal-soft text-brand-teal'>
            <CircleCheck className='size-10' aria-hidden='true' />
          </span>
          <div className='flex flex-col gap-3'>
            <h2 className='text-2xl font-bold leading-tight text-brand-navy md:text-[28px]'>
              {t('orders.thankYou.heading')}
            </h2>
            <p className='text-brand-body'>{t('orders.thankYou.intro')}</p>
          </div>

          <dl className='grid w-full grid-cols-1 gap-3 rounded-2xl bg-brand-teal-soft/60 p-5 text-left sm:grid-cols-3 sm:text-center'>
            <div className='flex justify-between gap-4 sm:flex-col sm:gap-1'>
              <dt className='text-sm text-brand-body'>
                {t('orders.thankYou.orderNumber')}
              </dt>
              <dd className='font-bold text-brand-navy'>{ref}</dd>
            </div>
            <div className='flex justify-between gap-4 sm:flex-col sm:gap-1'>
              <dt className='text-sm text-brand-body'>
                {t('orders.thankYou.total')}
              </dt>
              <dd className='font-bold text-brand-navy'>{total}</dd>
            </div>
            <div className='flex justify-between gap-4 sm:flex-col sm:gap-1'>
              <dt className='text-sm text-brand-body'>
                {t('orders.thankYou.payment')}
              </dt>
              <dd className='font-bold text-brand-navy'>{method}</dd>
            </div>
          </dl>

          <p className='text-sm text-brand-body'>
            {bankTransfer
              ? t('orders.thankYou.nextBankTransfer', { total })
              : t('orders.thankYou.nextCashOnDelivery', { total })}
          </p>

          <div className='flex w-full flex-col gap-3 sm:w-auto sm:flex-row'>
            <Link
              href={`/order/${order.id}`}
              className='flex h-12 items-center justify-center rounded-full bg-brand-teal px-8 font-bold text-white transition-colors hover:bg-brand-teal-deep md:h-11'
            >
              {t('orders.thankYou.viewOrder')}
            </Link>
            <Link
              href='/search'
              className='flex h-12 items-center justify-center rounded-full border border-brand-line px-8 font-bold text-brand-teal transition-colors hover:border-brand-teal md:h-11'
            >
              {t('orders.thankYou.continueShopping')}
            </Link>
          </div>
        </section>
      </CheckoutShell>
    </>
  );
};

export default ThankYouPage;
