import { Link } from '@/i18n/navigation';
import { ArrowRightIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

// Home section title. Centred by default; `align='left'` puts the title on
// the left with an optional "View all" style link (or any `aside`) on the
// right, like the product rows in the design.
const SectionHeading = ({
  title,
  subtitle,
  align = 'center',
  action,
  aside,
  className,
}: {
  title: string;
  subtitle?: string;
  align?: 'center' | 'left';
  action?: { label: string; href: string };
  aside?: React.ReactNode;
  className?: string;
}) => {
  if (align === 'left') {
    return (
      <div
        className={cn(
          'flex flex-col gap-4 md:flex-row md:items-end md:justify-between',
          className
        )}
      >
        <div className='flex flex-col gap-1.5'>
          <h2 className='section-title'>{title}</h2>
          {subtitle && <p className='section-subtitle'>{subtitle}</p>}
        </div>
        {aside}
        {action && (
          <Link
            href={action.href}
            className='group inline-flex h-10 w-fit shrink-0 items-center gap-2 rounded-full border border-brand-line bg-white px-5 text-sm font-bold text-brand-navy transition-colors hover:border-brand-teal hover:bg-brand-teal hover:text-white'
          >
            {action.label}
            <ArrowRightIcon
              className='size-4 transition-transform group-hover:translate-x-0.5'
              aria-hidden='true'
            />
          </Link>
        )}
      </div>
    );
  }

  return (
    <div
      className={cn(
        'mx-auto flex max-w-xl flex-col items-center gap-2 text-center',
        className
      )}
    >
      <h2 className='section-title'>{title}</h2>
      {subtitle && <p className='section-subtitle'>{subtitle}</p>}
    </div>
  );
};

export default SectionHeading;
