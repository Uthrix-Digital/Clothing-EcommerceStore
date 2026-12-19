import { Link } from '@/i18n/navigation';
import { cn } from '@/lib/utils';
import { LongArrow } from '@/features/home/components/long-arrow';

// "Shop now" call-to-action: the design's grey block with a long arrow.
// `light` is the outlined version.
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
      <LongArrow className='w-9 transition-transform group-hover:translate-x-1' />
    </Link>
  );
};

export default PillButton;
