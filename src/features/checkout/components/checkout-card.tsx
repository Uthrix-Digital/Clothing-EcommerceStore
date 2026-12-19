import { cn } from '@/lib/utils';

// Bordered panel used for "Delivery info", "Payment" and "Your order"
const CheckoutCard = ({
  title,
  subtitle,
  action,
  className,
  children,
}: {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
  className?: string;
  children: React.ReactNode;
}) => {
  return (
    <section
      className={cn(
        'flex flex-col gap-6 border border-brand-line p-5 md:p-10',
        className
      )}
    >
      <div className='flex items-start justify-between gap-4'>
        <div className='flex flex-col gap-2'>
          <h2 className='text-base font-medium uppercase leading-tight tracking-[0.06em] text-brand-ink [font-stretch:112%]'>
            {title}
          </h2>
          {subtitle && <p className='text-sm text-brand-body'>{subtitle}</p>}
        </div>
        {action}
      </div>
      {children}
    </section>
  );
};

export default CheckoutCard;
