import { cn } from '@/lib/utils';

// Thin long arrow used on the design's call-to-action blocks
export const LongArrow = ({
  className,
  direction = 'right',
}: {
  className?: string;
  direction?: 'right' | 'left';
}) => (
  <svg
    viewBox='0 0 50 12'
    aria-hidden='true'
    className={cn(
      'h-3 w-12 shrink-0',
      direction === 'left' && '-scale-x-100',
      className
    )}
    fill='none'
    stroke='currentColor'
    strokeWidth='1.3'
    strokeLinecap='round'
    strokeLinejoin='round'
  >
    <path d='M1 6h48M43.5 1 49 6l-5.5 5' />
  </svg>
);
