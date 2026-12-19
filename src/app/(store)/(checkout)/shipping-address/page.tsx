import { redirect } from 'next/navigation';
import { requireUser } from '@/lib/auth/guards';
import { getMyBag } from '@/features/bag/queries';
import { getUserById } from '@/features/users/queries';
import { Metadata } from 'next';
import { ShippingAddress } from '@/features/checkout/types';
import ShippingAddressForm from '@/features/checkout/components/shipping-address-form';
import CheckoutShell from '@/features/checkout/components/checkout-shell';
import OrderSummary from '@/features/checkout/components/order-summary';

export async function generateMetadata(): Promise<Metadata> {
  return { title: 'Shipping Address' };
}

const ShippingAddressPage = async () => {
  const bag = await getMyBag();

  if (!bag || bag.items.length === 0) return redirect('/bag');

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
