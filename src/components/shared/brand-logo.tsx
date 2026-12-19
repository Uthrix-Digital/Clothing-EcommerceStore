import { cn } from '@/lib/utils';

// The store's mark from the Figma design: a split diamond, the left half
// light grey, the right half black. `withName` adds the store name as an
// expanded wordmark (footer, auth pages). Purely visual: the link around it
// carries the accessible name.
const BrandLogo = ({
  className,
  name,
  withName = false,
}: {
  className?: string;
  name?: string;
  withName?: boolean;
}) => (
  <span className={cn('inline-flex items-center gap-2.5', className)}>
    <svg
      viewBox='0 0 40 44'
      aria-hidden='true'
      className='h-full w-auto shrink-0'
    >
      <polygon points='19,10 6,22 19,34' fill='#CFCFCC' />
      <polygon points='19,2 36,22 19,42' fill='#111111' />
    </svg>
    {withName && name && (
      <span className='font-display text-[1.15em] font-black uppercase leading-none tracking-[0.02em] text-brand-ink [font-stretch:125%]'>
        {name}
      </span>
    )}
  </span>
);

export default BrandLogo;
