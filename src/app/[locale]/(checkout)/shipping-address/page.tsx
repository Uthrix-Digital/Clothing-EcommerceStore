import { getTranslations } from 'next-intl/server';
import { requireUser } from '@/lib/auth/guards';
import { getMyBagForDisplay } from '@/features/bag/queries';
import { getUserById } from '@/features/users/queries';
import { Metadata } from 'next';
import { localizedRedirect } from '@/i18n/server';
import { ShippingAddress } from '@/features/checkout/types';
import ShippingAddressForm from '@/features/checkout/components/shipping-address-form';
import CheckoutShell from '@/features/checkout/components/checkout-shell';
import OrderSummary from '@/features/checkout/components/order-summary';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('checkout.meta');
  return { title: t('shipping') };
}

const ShippingAddressPage = async () => {
  const bag = await getMyBagForDisplay();

  if (!bag || bag.items.length === 0) return localizedRedirect('/bag');

  const { userId } = await requireUser();

  const user = await getUserById(userId);

  return (
    <CheckoutShell step={1}>
      <div className='grid grid-cols-1 items-start gap-10 lg:grid-cols-[minmax(0,1fr)_380px] lg:gap-8'>
        <ShippingAddressForm
          address={user.address as ShippingAddress | null}
          phoneNumber={user.phoneNumber}
          phoneNumberVerified={user.phoneNumberVerified}
        />
        <OrderSummary {...bag} />
      </div>
    </CheckoutShell>
  );
};

export default ShippingAddressPage;
