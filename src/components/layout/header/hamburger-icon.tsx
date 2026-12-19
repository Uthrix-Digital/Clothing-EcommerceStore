// Three thin lines of different lengths (the design's menu icon)
export const HamburgerIcon = ({ className }: { className?: string }) => (
  <svg
    viewBox='0 0 28 20'
    aria-hidden='true'
    className={className ?? 'h-5 w-7'}
    fill='none'
    stroke='currentColor'
    strokeWidth='1.6'
    strokeLinecap='round'
  >
    <path d='M1 2h26M1 10h18M1 18h26' />
  </svg>
);
