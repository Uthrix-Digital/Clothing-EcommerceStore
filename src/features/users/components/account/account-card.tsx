import type { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

// One section of the account page. `id` is the anchor the sidebar links to.
const AccountCard = ({
  id,
  icon: Icon,
  title,
  description,
  action,
  tone = 'default',
  children,
}: {
  id: string;
  icon: LucideIcon;
  title: string;
  description?: string;
  action?: React.ReactNode;
  tone?: 'default' | 'danger';
  children: React.ReactNode;
}) => {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className={cn(
        'scroll-mt-28 rounded-2xl border bg-white p-4 sm:p-5 md:p-7',
        tone === 'danger' ? 'border-destructive/30' : 'border-brand-line'
      )}
    >
      <div className='mb-6 flex flex-wrap items-start justify-between gap-4'>
        <div className='flex items-start gap-3'>
          <span
            className={cn(
              'flex size-10 shrink-0 items-center justify-center rounded-xl',
              tone === 'danger'
                ? 'bg-destructive/10 text-destructive'
                : 'bg-brand-teal/10 text-brand-teal'
            )}
          >
            <Icon className='size-5' aria-hidden='true' />
          </span>
          <div>
            <h2
              id={`${id}-title`}
              className='text-xl font-bold leading-tight text-brand-navy md:text-[22px]'
            >
              {title}
            </h2>
            {description && (
              <p className='mt-1 text-sm text-brand-body'>{description}</p>
            )}
          </div>
        </div>
        {action}
      </div>
      {children}
    </section>
  );
};

// Label + control, matching the checkout form fields
export const Field = ({
  label,
  htmlFor,
  hint,
  className,
  children,
}: {
  label: string;
  htmlFor: string;
  hint?: string;
  className?: string;
  children: React.ReactNode;
}) => (
  <div className={cn('flex flex-col gap-2', className)}>
    <label htmlFor={htmlFor} className='text-base text-brand-ink'>
      {label}
    </label>
    {children}
    {hint && <p className='text-xs text-brand-gray'>{hint}</p>}
  </div>
);

export const primaryButtonClass =
  'inline-flex h-10 items-center justify-center gap-2 bg-brand-teal px-5 text-sm font-bold text-white transition-opacity hover:opacity-90 disabled:opacity-70';

export const outlineButtonClass =
  'inline-flex h-10 items-center justify-center gap-2 border border-brand-line bg-white px-5 text-sm font-bold text-brand-ink transition-colors hover:border-brand-teal hover:opacity-70 disabled:opacity-70';

export default AccountCard;
