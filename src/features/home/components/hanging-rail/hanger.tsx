// A wire clothes hanger, drawn in the store's ink colour. The hook's top
// sits on the rod at about 2% of the piece's width from its top, which is
// where the piece pivots when it swings.
const Hanger = ({ className }: { className?: string }) => (
  <svg
    viewBox='0 0 200 80'
    fill='none'
    aria-hidden='true'
    focusable='false'
    className={className}
  >
    <path
      d='M100 40 V31 C100 25 107 22 107 13 C107 6 102 2.5 97 2.5 C92 2.5 88 6 88 11'
      stroke='currentColor'
      strokeWidth='3'
      strokeLinecap='round'
    />
    <path
      d='M100 40 L17 70 C9 73 11 78.5 19 78.5 H181 C189 78.5 191 73 183 70 Z'
      stroke='currentColor'
      strokeWidth='3'
      strokeLinejoin='round'
    />
    <rect x='96.5' y='36' width='7' height='8' rx='1.5' fill='currentColor' />
  </svg>
);

export default Hanger;
