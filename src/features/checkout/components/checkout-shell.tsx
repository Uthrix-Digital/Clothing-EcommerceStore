import { Crumb } from '@/components/shared/breadcrumbs';
import PageBanner from '@/components/shared/page-banner';
import CheckoutSteps from '@/features/checkout/components/checkout-steps';

// Title banner + (optional) step indicator for checkout pages
const CheckoutShell = ({
  title,
  crumbs,
  step,
  children,
}: {
  title?: string;
  crumbs?: Crumb[];
  step?: number;
  children: React.ReactNode;
}) => {
  return (
    <>
      <PageBanner
        title={title ?? 'Check out'}
        crumbs={crumbs ?? [{ label: 'Home', href: '/' }, { label: 'Checkout' }]}
      />
      <div className='wrapper flex flex-col gap-8 !pb-20 !pt-8 md:!pt-12'>
        {step !== undefined && (
          <div className='rounded-2xl border border-brand-line bg-white px-4 py-2.5 sm: sm:px-6'>
            <CheckoutSteps current={step} />
          </div>
        )}
        {children}
      </div>
    </>
  );
};

export default CheckoutShell;
