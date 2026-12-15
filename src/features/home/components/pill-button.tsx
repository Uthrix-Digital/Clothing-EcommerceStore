import { Link } from '@/i18n/navigation';
import { ArrowRightIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

// "Shop now" call-to-action: a pill with an arrow. `light` is the white
// version for coloured backgrounds.
const PillButton = ({
  href,
  children,
  className,
  light = false,
}: {
  href: string;
  children: React.ReactNode;
  className?: string;
  light?: boolean;
}) => {
  return (
    <Link
      href={href}
      className={cn('group', light ? 'btn-pill-light' : 'btn-pill', className)}
    >
      {children}
      <ArrowRightIcon
        className='size-4 transition-transform group-hover:translate-x-0.5'
        aria-hidden='true'
      />
    </Link>
  );
};

export default PillButton;
