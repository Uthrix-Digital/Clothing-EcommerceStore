import { getTranslations } from 'next-intl/server';
import { Metadata } from 'next';
import { requireUser } from '@/lib/auth/guards';
import { getUserById } from '@/features/users/queries';
import { getMyBagForDisplay } from '@/features/bag/queries';
import PaymentMethodForm from '@/features/checkout/components/payment-method-form';
import CheckoutShell from '@/features/checkout/components/checkout-shell';
import OrderSummary from '@/features/checkout/components/order-summary';
import { getAvailablePaymentMethods } from '@/features/checkout/queries';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('checkout.meta');
  return { title: t('payment') };
}

const getBagSafe = async () => {
  try {
    return await getMyBagForDisplay();
  } catch {
    return undefined;
  }
};

const PaymentMethodPage = async () => {
  const { userId } = await requireUser();

  const [user, bag, paymentMethods] = await Promise.all([
    getUserById(userId),
    getBagSafe(),
    getAvailablePaymentMethods(),
  ]);

  return (
    <CheckoutShell step={2}>
      <div className='grid grid-cols-1 items-start gap-10 lg:grid-cols-[minmax(0,1fr)_380px] lg:gap-8'>
        <PaymentMethodForm
          preferredPaymentMethod={user.paymentMethod}
          paymentMethods={paymentMethods}
        />
        {bag && bag.items.length > 0 && <OrderSummary {...bag} />}
      </div>
    </CheckoutShell>
  );
};

export default PaymentMethodPage;
