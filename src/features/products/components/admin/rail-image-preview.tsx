'use client';

import Image from 'next/image';
import { X } from 'lucide-react';
import Hanger, {
  HANGER_LAYOUT,
} from '@/features/home/components/hanging-rail/hanger';

// How a hanger photo hangs on the home page's best sellers rail: the same
// hanger and placement as the store, at a small size, over a checkerboard
// so a background that isn't transparent shows at once
const RailImagePreview = ({
  src,
  onRemove,
}: {
  src: string | null;
  onRemove: () => void;
}) => (
  <div className='relative h-[198px] w-36 shrink-0 overflow-hidden rounded-md border bg-[repeating-conic-gradient(#ececec_0%_25%,#fff_0%_50%)] bg-[length:16px_16px] [--rail-w:9rem]'>
    <div className='absolute inset-x-0 top-[calc(var(--rail-w)*0.022)] h-[2px] bg-neutral-400' />
    <Hanger
      className='absolute top-0'
      style={{
        left: `${HANGER_LAYOUT.inset * 100}%`,
        right: `${HANGER_LAYOUT.inset * 100}%`,
      }}
    />
    {src ? (
      <>
        <span
          className='absolute inset-x-0 block aspect-[4/5]'
          style={{ top: `calc(var(--rail-w) * ${HANGER_LAYOUT.garmentTop})` }}
        >
          <Image
            src={src}
            alt='Hanger photo'
            fill
            sizes='144px'
            className='object-contain object-top'
          />
        </span>
        <button
          type='button'
          onClick={onRemove}
          aria-label='Remove hanger photo'
          className='absolute right-1 top-1 rounded-full bg-white/90 p-1 shadow hover:bg-white'
        >
          <X className='size-3.5' />
        </button>
      </>
    ) : (
      <span className='absolute inset-x-3 bottom-3 text-center text-[11px] leading-tight text-neutral-500'>
        No hanger photo yet
      </span>
    )}
  </div>
);

export default RailImagePreview;
