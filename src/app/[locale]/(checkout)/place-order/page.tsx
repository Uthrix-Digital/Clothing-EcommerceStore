import { getTranslations } from 'next-intl/server';
import { requireUser } from '@/lib/auth/guards';
import { getMyBagForDisplay } from '@/features/bag/queries';
import { getUserById } from '@/features/users/queries';
import { ShippingAddress } from '@/features/checkout/types';
import { Metadata } from 'next';
import { localizedRedirect } from '@/i18n/server';
import { Link } from '@/i18n/navigation';
import CheckoutShell from '@/features/checkout/components/checkout-shell';
import CheckoutCard from '@/features/checkout/components/checkout-card';
import OrderSummary from '@/features/checkout/components/order-summary';
import AddressBlock from '@/features/checkout/components/address-block';
import PlaceOrderForm from '@/features/orders/components/place-order-form';
import BankTransferNote from '@/features/checkout/components/bank-transfer-note';
import {
  isBankTransfer,
  isOfferedPaymentMethod,
  paymentMethodLabel,
} from '@/features/checkout/payment-methods';
import { isPaymentMethodAvailable } from '@/features/checkout/queries';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('checkout.meta');
  return { title: t('placeOrder') };
}

const EditLink = ({ href, label }: { href: string; label: string }) => (
  <Link
    href={href}
    className='rounded-lg border border-brand-line px-3 py-1 text-sm font-semibold text-brand-teal hover:border-brand-teal'
  >
    {label}
  </Link>
);

const PlaceOrderPage = async () => {
  const bag = await getMyBagForDisplay();
  const { userId } = await requireUser();

  const user = await getUserById(userId);

  if (!bag || bag.items.length === 0) return localizedRedirect('/bag');
  // The courier needs a phone number to deliver
  if (!user.address || !user.phoneNumber)
    return localizedRedirect('/shipping-address');
  // A saved method the store no longer offers (e.g. PayPal, or bank transfer
  // with no active bank account) must be re-picked
  if (!(await isPaymentMethodAvailable(user.paymentMethod))) {
    return localizedRedirect('/payment-method');
  }

  const userAddress = user.address as ShippingAddress;
  // Checked by isPaymentMethodAvailable above
  const paymentMethod = user.paymentMethod as string;
  const bankTransfer = isBankTransfer(paymentMethod);
  const t = await getTranslations('checkout');

  return (
    <CheckoutShell step={3}>
      <div className='grid grid-cols-1 items-start gap-10 lg:grid-cols-[minmax(0,1fr)_380px] lg:gap-8'>
        <div className='flex flex-col gap-10'>
          <CheckoutCard
            title={t('deliveryInfo')}
            action={<EditLink href='/shipping-address' label={t('edit')} />}
          >
            <AddressBlock
              address={{ ...userAddress, phone: user.phoneNumber }}
            />
          </CheckoutCard>
          <CheckoutCard
            title={t('payment')}
            subtitle={
              bankTransfer ? t('payByTransferAfter') : t('payCashOnDelivery')
            }
            action={<EditLink href='/payment-method' label={t('edit')} />}
          >
            <p className='flex items-center gap-2 font-semibold text-brand-ink'>
              <span className='size-3 rounded-full border-[3px] border-brand-teal' />
              {isOfferedPaymentMethod(paymentMethod)
                ? t(`methods.${paymentMethod}.label`)
                : paymentMethodLabel(paymentMethod)}
            </p>
            {bankTransfer && <BankTransferNote />}
          </CheckoutCard>
        </div>
        <OrderSummary {...bag}>
          <PlaceOrderForm paymentMethod={paymentMethod} />
        </OrderSummary>
      </div>
    </CheckoutShell>
  );
};

export default PlaceOrderPage;
