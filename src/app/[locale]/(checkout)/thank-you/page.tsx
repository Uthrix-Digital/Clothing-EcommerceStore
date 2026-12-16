import { getTranslations } from 'next-intl/server';
import { Metadata } from 'next';
import { CircleCheck, PackageSearch } from 'lucide-react';
import { Link } from '@/i18n/navigation';
import { getSession } from '@/lib/auth/guards';
import { getRecentOrderIdForUser } from '@/features/orders/recent-order';
import { localizedPath, localizedRedirect } from '@/i18n/server';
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

const primaryButton =
  'flex h-12 items-center justify-center rounded-full bg-brand-teal px-8 font-bold text-white transition-colors hover:bg-brand-teal-deep md:h-11';
const secondaryButton =
  'flex h-12 items-center justify-center rounded-full border border-brand-line px-8 font-bold text-brand-teal transition-colors hover:border-brand-teal md:h-11';

// The signed-in customer's just-placed order (see getRecentOrderIdForUser).
// A signed-out visitor signs in and comes back here.
async function getRecentOrder() {
  const session = await getSession();
  if (!session) {
    const back = await localizedPath('/thank-you');
    return localizedRedirect(
      `/sign-in?callbackUrl=${encodeURIComponent(back)}`
    );
  }
  const orderId = await getRecentOrderIdForUser(session.user.id);
  return orderId ? getOrderById(orderId) : null;
}

// Where checkout lands after Place order, at one fixed URL (/thank-you) for
// ad conversion tracking. The order comes from a cookie set by createOrder
// (or, without it, the customer's newest order from the last hour):
// thanks the customer, gives the order number and links to its details.
// Refreshing works for an hour; a newer order replaces the cookie.
const ThankYouPage = async () => {
  const order = await getRecentOrder();
  const t = await getTranslations();
  const crumbs = [
    { label: t('common.home'), href: '/' },
    { label: t('orders.thankYou.crumb') },
  ];

  if (!order) {
    return (
      <CheckoutShell title={t('orders.thankYou.title')} crumbs={crumbs}>
        <section className='mx-auto flex w-full max-w-2xl flex-col items-center gap-6 rounded-2xl border border-brand-line bg-white px-5 py-10 text-center md:px-10 md:py-14'>
          <span className='flex size-20 items-center justify-center rounded-full bg-brand-teal-soft text-brand-teal'>
            <PackageSearch className='size-10' aria-hidden='true' />
          </span>
          <div className='flex flex-col gap-3'>
            <h2 className='text-2xl font-bold leading-tight text-brand-navy md:text-[28px]'>
              {t('orders.thankYou.noRecentHeading')}
            </h2>
            <p className='text-brand-body'>
              {t('orders.thankYou.noRecentText')}
            </p>
          </div>
          <div className='flex w-full flex-col gap-3 sm:w-auto sm:flex-row'>
            <Link href='/user/profile?tab=orders' className={primaryButton}>
              {t('orders.thankYou.myOrders')}
            </Link>
            <Link href='/search' className={secondaryButton}>
              {t('orders.thankYou.continueShopping')}
            </Link>
          </div>
        </section>
      </CheckoutShell>
    );
  }

  const ref = formatOrderRef(order.id);
  const total = formatCurrency(order.totalPrice);
  const bankTransfer = isBankTransfer(order.paymentMethod);
  const method = isOfferedPaymentMethod(order.paymentMethod)
    ? t(`checkout.methods.${order.paymentMethod}.label`)
    : paymentMethodLabel(order.paymentMethod);

  return (
    <>
      <PurchaseEvent order={order} />
      <CheckoutShell title={t('orders.thankYou.title')} crumbs={crumbs}>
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
            <Link href={`/order/${order.id}`} className={primaryButton}>
              {t('orders.thankYou.viewOrder')}
            </Link>
            <Link href='/search' className={secondaryButton}>
              {t('orders.thankYou.continueShopping')}
            </Link>
          </div>
        </section>
      </CheckoutShell>
    </>
  );
};

export default ThankYouPage;
