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
      'group flex items-center gap-2.5 font-semibold leading-tight transition-colors hover:text-brand-teal',
      nested ? 'text-sm' : 'text-[15px]',
      active ? 'text-brand-teal' : 'text-brand-body'
    )}
  >
    <span
      aria-hidden='true'
      className={cn(
        'flex shrink-0 items-center justify-center border transition-colors',
        nested ? 'size-4 rounded-[4px]' : 'size-[18px] rounded-[5px]',
        active
          ? 'border-brand-teal bg-brand-teal text-white'
          : 'border-brand-line bg-white group-hover:border-brand-teal'
      )}
    >
      {active && (
        <CheckIcon className={nested ? 'size-2.5' : 'size-3'} strokeWidth={3} />
      )}
    </span>
    {label}
  </Link>
);

export default FilterLink;
