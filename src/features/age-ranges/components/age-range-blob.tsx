import { cn } from '@/lib/utils';

// Soft blob shape behind each age range (viewBox 0 0 200 190)
// (a wavy circle: radius 82 with a 6-lobe and a 2-lobe ripple)
const BLOB_PATH =
  'M100 20.2C103.4 21.3 106.5 22.6 109.7 23.5C112.9 24.3 116 24.9 119.3 25.2C122.6 25.5 126.1 25.4 129.7 25.5C133.3 25.7 137.2 25.6 140.9 26.3C144.6 26.9 148.5 27.9 151.8 29.5C155.1 31.1 158.2 33.5 160.7 36.1C163.1 38.8 165 42.2 166.5 45.5C168.1 48.8 168.9 52.4 170 55.8C171 59.2 171.7 62.5 172.8 65.7C174 68.9 175.3 71.9 176.8 75.0C178.3 78.2 180.3 81.2 182 84.5C183.7 87.9 185.7 91.4 186.8 95.0C188 98.6 188.9 102.6 188.9 106.3C188.8 110.1 188 114 186.5 117.5C185 120.9 182.5 124.2 179.9 127.1C177.4 130 174.1 132.5 171.2 134.9C168.3 137.3 165.2 139.3 162.6 141.6C159.9 143.9 157.6 146.1 155.3 148.6C153 151.2 151.1 154 148.8 156.7C146.5 159.4 144.3 162.4 141.6 164.9C138.9 167.3 135.9 169.8 132.6 171.3C129.3 172.9 125.5 173.9 121.9 174.2C118.2 174.5 114.3 173.9 110.6 173.2C107 172.5 103.4 171 100 169.8C96.6 168.7 93.5 167.4 90.3 166.5C87.1 165.7 84 165.1 80.7 164.8C77.4 164.5 73.9 164.6 70.3 164.5C66.7 164.3 62.8 164.4 59.1 163.7C55.4 163.1 51.5 162.1 48.2 160.5C44.9 158.9 41.8 156.5 39.3 153.9C36.9 151.2 35 147.8 33.5 144.5C31.9 141.2 31.1 137.6 30 134.2C29 130.8 28.3 127.5 27.2 124.3C26 121.1 24.7 118.1 23.2 115.0C21.7 111.8 19.7 108.8 18 105.5C16.3 102.1 14.3 98.6 13.2 95.0C12 91.4 11.1 87.4 11.1 83.7C11.2 79.9 12 76 13.5 72.5C15 69.1 17.5 65.8 20.1 62.9C22.6 60 25.9 57.5 28.8 55.1C31.7 52.7 34.8 50.7 37.4 48.4C40.1 46.1 42.4 43.9 44.7 41.4C47 38.8 48.9 36 51.2 33.3C53.5 30.6 55.7 27.6 58.4 25.1C61.1 22.7 64.1 20.2 67.4 18.7C70.7 17.1 74.5 16.1 78.1 15.8C81.8 15.5 85.7 16.1 89.4 16.8C93 17.5 96.6 19 100 20.2Z';

// Fill and outline per tile, in turn: the brand pastels (sky, lilac, mint,
// rose, lemon) with a deeper line of the same hue
export const BLOB_TINTS = [
  { fill: '#E6F5FA', stroke: '#B9DDE8' },
  { fill: '#F7E6F9', stroke: '#DDB8E6' },
  { fill: '#E1FBDE', stroke: '#B3E3AB' },
  { fill: '#FFE3E3', stroke: '#F6B3B3' },
  { fill: '#FFF8D9', stroke: '#EEDF86' },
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
          y='12'
          width='184'
          height='166'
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
          className='font-heading text-[44px] font-bold'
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
