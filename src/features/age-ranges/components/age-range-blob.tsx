import { cn } from '@/lib/utils';

// The frame behind each age range (viewBox 0 0 200 190): a plain
// rectangle with a thin outline, in the store's monochrome look
const BLOB_PATH = 'M8 4H192V186H8Z';

// Fill and outline per tile, in turn: quiet neutral greys
export const BLOB_TINTS = [
  { fill: '#ECEDF1', stroke: '#C9C9C6' },
  { fill: '#E6E6E4', stroke: '#BDBDBA' },
  { fill: '#EBEBE9', stroke: '#C4C4C1' },
];

// An age range's photo cropped to a coloured blob, as in the "Shop by age"
// design. Without a photo, the blob shows the ages in large type. Inline SVG,
// so the crop is exact at any size and the photo loads lazily.
// `id` names the photo's clip path: unique on the page, e.g. the range's id.
const AgeRangeBlob = ({
  id,
  image,
  label,
  alt,
  index = 0,
  className,
}: {
  id: string;
  image: string | null;
  label: string;
  alt: string;
  index?: number;
  className?: string;
}) => {
  const clipId = `age-blob-${id}`;
  const tint = BLOB_TINTS[index % BLOB_TINTS.length];

  return (
    <svg
      viewBox='0 0 200 190'
      // alt='' when a link around it already names the range
      {...(alt ? { role: 'img', 'aria-label': alt } : { 'aria-hidden': true })}
      className={cn(
        'block aspect-[200/190] w-full overflow-visible',
        className
      )}
    >
      <defs>
        <clipPath id={clipId}>
          <path d={BLOB_PATH} />
        </clipPath>
      </defs>
      <path d={BLOB_PATH} fill={tint.fill} />
      {image ? (
        <image
          href={image}
          x='8'
          y='4'
          width='184'
          height='182'
          preserveAspectRatio='xMidYMax slice'
          clipPath={`url(#${clipId})`}
        />
      ) : (
        <text
          x='100'
          y='98'
          textAnchor='middle'
          dominantBaseline='middle'
          fill={tint.stroke}
          className='font-heading text-[44px] font-black'
        >
          {label}
        </text>
      )}
      <path
        d={BLOB_PATH}
        fill='none'
        stroke={tint.stroke}
        strokeWidth='4'
        strokeLinejoin='round'
      />
    </svg>
  );
};

export default AgeRangeBlob;
