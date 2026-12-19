import { Link } from '@/i18n/navigation';
import { CheckIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

// A shop sidebar filter: a link that looks like a checkbox. `nested` is the
// smaller style for subcategories under their category.
const FilterLink = ({
  href,
  label,
  active,
  nested = false,
}: {
  href: string;
  label: string;
  active: boolean;
  nested?: boolean;
}) => (
  <Link
    href={href}
    aria-current={active ? 'page' : undefined}
    className={cn(
      'group flex items-center gap-3 leading-tight tracking-[0.04em] transition-colors hover:text-brand-ink',
      nested ? 'text-[13px]' : 'text-sm',
      active ? 'text-brand-ink' : 'text-brand-body'
    )}
  >
    <span
      aria-hidden='true'
      className={cn(
        'flex shrink-0 items-center justify-center border transition-colors',
        nested ? 'size-4' : 'size-[22px]',
        active
          ? 'border-brand-ink bg-brand-ink text-white'
          : 'border-brand-ink/30 bg-transparent group-hover:border-brand-ink'
      )}
    >
      {active && (
        <CheckIcon className={nested ? 'size-2.5' : 'size-3'} strokeWidth={2} />
      )}
    </span>
    {label}
  </Link>
);

export default FilterLink;
