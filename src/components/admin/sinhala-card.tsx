import { Languages } from 'lucide-react';
import { cn } from '@/lib/utils';

// Admin forms: the Sinhala twins of a record's text, shown on the /si store.
// Every field is optional: left empty, the store shows the English.
export const SinhalaCard = ({
  children,
  missing = 0,
  className,
}: {
  children: React.ReactNode;
  // How many translatable fields still have English only
  missing?: number;
  className?: string;
}) => (
  <section
    className={cn(
      'flex flex-col gap-5 rounded-xl border p-4 md:p-5',
      className
    )}
    aria-labelledby='sinhala-card-title'
  >
    <div className='flex flex-wrap items-start justify-between gap-2'>
      <div className='flex flex-col gap-1'>
        <h2
          id='sinhala-card-title'
          className='flex items-center gap-2 text-base font-semibold'
        >
          <Languages className='size-4' aria-hidden='true' />
          Sinhala (සිංහල)
        </h2>
        <p className='text-sm text-muted-foreground'>
          Shown on the Sinhala store (/si). Leave a field empty to show the
          English there.
        </p>
      </div>
      <SinhalaMissingBadge count={missing} />
    </div>
    {children}
  </section>
);

// "Sinhala missing" marker for admin forms and lists
export const SinhalaMissingBadge = ({ count }: { count: number }) =>
  count > 0 ? (
    <span className='w-fit rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-800'>
      Sinhala missing{count > 1 ? ` (${count})` : ''}
    </span>
  ) : null;
