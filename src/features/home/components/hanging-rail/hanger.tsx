import { useId } from 'react';

// Where the hanger and the garment sit in a rail piece, as fractions of
// the piece's width. Shared by the store's rail, the admin preview and the
// hanger photo editor, so all three hang a garment the same way.
export const HANGER_LAYOUT = {
  // The hanger spans the middle of the piece, narrower than the garment
  inset: 0.22,
  // Top of the garment's 4:5 frame: just below the hanger's neck, so the
  // shirt covers the wooden arms and only the hook shows above the collar
  garmentTop: 0.12,
  // The rod, through the hook's curl
  rodTop: 0.022,
} as const;

// A wooden clothes hanger with a metal hook. Drawn behind the garment: the
// hook's curl sits on the rod at about 2% of the piece's width from its
// top, which is where the piece pivots when it swings.
const Hanger = ({
  className,
  style,
}: {
  className?: string;
  style?: React.CSSProperties;
}) => {
  const id = useId();
  const wood = `${id}-wood`;
  return (
    <svg
      viewBox='0 0 200 72'
      fill='none'
      aria-hidden='true'
      focusable='false'
      className={className}
      style={style}
    >
      <defs>
        <linearGradient id={wood} x1='0' y1='0' x2='0' y2='1'>
          <stop offset='0' stopColor='#d9b48a' />
          <stop offset='0.55' stopColor='#b8875a' />
          <stop offset='1' stopColor='#8f6440' />
        </linearGradient>
      </defs>
      {/* Metal hook */}
      <path
        d='M100 40 V31 C100 25 107 22 107 13 C107 6 102 2.5 97 2.5 C92 2.5 88 6 88 11'
        stroke='#6f6f6d'
        strokeWidth='3'
        strokeLinecap='round'
      />
      {/* Wooden arms, sloping like shoulders */}
      <path
        d='M6 62 C40 47 72 38 100 38 C128 38 160 47 194 62 C197 63.5 196.5 68.5 192.5 69.5 C160 58.5 128 49.5 100 49.5 C72 49.5 40 58.5 7.5 69.5 C3.5 68.5 3 63.5 6 62 Z'
        fill={`url(#${wood})`}
        stroke='#7a5434'
        strokeWidth='0.8'
      />
      {/* Brass nut where the hook meets the wood */}
      <rect x='96.5' y='34.5' width='7' height='6' rx='1.5' fill='#a88b4a' />
    </svg>
  );
};

export default Hanger;
