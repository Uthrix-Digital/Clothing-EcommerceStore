import { redirect } from 'next/navigation';
import { requireUser } from '@/lib/auth/guards';
import { getMyBag } from '@/features/bag/queries';
import { getUserById } from '@/features/users/queries';
import { ShippingAddress } from '@/features/checkout/types';
import { Metadata } from 'next';
import Link from 'next/link';
import CheckoutShell from '@/features/checkout/components/checkout-shell';
import CheckoutCard from '@/features/checkout/components/checkout-card';
import OrderSummary from '@/features/checkout/components/order-summary';
import AddressBlock from '@/features/checkout/components/address-block';
import PlaceOrderForm from '@/features/orders/components/place-order-form';
import BankTransferNote from '@/features/checkout/components/bank-transfer-note';
import {
  isBankTransfer,
  paymentMethodLabel,
} from '@/features/checkout/payment-methods';
import { isPaymentMethodAvailable } from '@/features/checkout/queries';

export async function generateMetadata(): Promise<Metadata> {
  return { title: 'Place Order' };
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
  const bag = await getMyBag();
  const { userId } = await requireUser();

  const user = await getUserById(userId);

  if (!bag || bag.items.length === 0) return redirect('/bag');
  // The courier needs a phone number to deliver
  if (!user.address || !user.phoneNumber)
    return redirect('/shipping-address');
  // A saved method the store no longer offers (e.g. PayPal, or bank transfer
  // with no active bank account) must be re-picked
  if (!(await isPaymentMethodAvailable(user.paymentMethod))) {
    return redirect('/payment-method');
  }

  const userAddress = user.address as ShippingAddress;
  // Checked by isPaymentMethodAvailable above
  const paymentMethod = user.paymentMethod as string;
  const bankTransfer = isBankTransfer(paymentMethod);
  return (
    <CheckoutShell step={3}>
      <div className='grid grid-cols-1 items-start gap-10 lg:grid-cols-[minmax(0,1fr)_380px] lg:gap-8'>
        <div className='flex flex-col gap-10'>
          <CheckoutCard
            title='Delivery info'
            action={<EditLink href='/shipping-address' label='Edit' />}
          >
            <AddressBlock
              address={{ ...userAddress, phone: user.phoneNumber }}
            />
          </CheckoutCard>
          <CheckoutCard
            title='Payment'
            subtitle={
              bankTransfer ? 'Pay by bank transfer after you place your order.' : 'Pay in cash when your order is delivered.'
            }
            action={<EditLink href='/payment-method' label='Edit' />}
          >
            <p className='flex items-center gap-2 font-semibold text-brand-ink'>
              <span className='size-3 rounded-full border-[3px] border-brand-teal' />
              {paymentMethodLabel(paymentMethod)}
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
