'use client';

import { forwardRef } from 'react';
import Image from 'next/image';
import { RailProduct } from '@/features/products/types';
import Hanger, {
  HANGER_LAYOUT,
} from '@/features/home/components/hanging-rail/hanger';
import { cn } from '@/lib/utils';

// One garment on the rail: our hanger, and either the product's cut-out
// photo hung straight on it, or (no cut-out yet) its first photo as a framed
// card. The element is positioned by the rail (style written per frame);
// `initialStyle` places it for the server render.
const RailPiece = forwardRef<
  HTMLButtonElement,
  {
    product: RailProduct;
    label: string;
    // Copies that fill out a short list are hidden from screen readers
    copy: boolean;
    eager: boolean;
    initialStyle: React.CSSProperties;
    onClick: () => void;
  }
>(({ product, label, copy, eager, initialStyle, onClick }, ref) => (
  <button
    ref={ref}
    type='button'
    tabIndex={-1}
    aria-hidden={copy || undefined}
    aria-label={copy ? undefined : label}
    onClick={onClick}
    style={initialStyle}
    // The hook's top (2% down) is the pivot the garment swings from
    className='absolute left-1/2 top-0 -ml-[calc(var(--rail-w)/2)] h-[calc(var(--rail-w)*1.42)] w-[var(--rail-w)] origin-[50%_2%] cursor-pointer select-none focus-visible:outline-none [will-change:transform]'
  >
    <Hanger
      className='absolute top-0'
      style={{
        left: `${HANGER_LAYOUT.inset * 100}%`,
        right: `${HANGER_LAYOUT.inset * 100}%`,
      }}
    />
    {product.cutout ? (
      <span
        className='absolute inset-x-0 block aspect-[4/5]'
        style={{ top: `calc(var(--rail-w) * ${HANGER_LAYOUT.garmentTop})` }}
      >
        <Image
          src={product.cutout}
          alt={copy ? '' : product.name}
          fill
          draggable={false}
          sizes='(min-width: 1280px) 250px, (min-width: 768px) 26vw, 56vw'
          loading={eager ? 'eager' : 'lazy'}
          className='object-contain object-top [filter:drop-shadow(0_16px_14px_rgba(0,0,0,0.16))]'
        />
      </span>
    ) : (
      <span
        className={cn(
          'absolute inset-x-[10%] top-[calc(var(--rail-w)*0.14)] block aspect-[4/5] overflow-hidden border border-brand-line bg-brand-photo',
          'shadow-[0_18px_30px_-12px_rgba(0,0,0,0.3)]'
        )}
      >
        <Image
          src={product.image}
          alt={copy ? '' : product.name}
          fill
          draggable={false}
          sizes='(min-width: 1280px) 200px, (min-width: 768px) 21vw, 45vw'
          loading={eager ? 'eager' : 'lazy'}
          className='object-cover'
        />
      </span>
    )}
  </button>
));
RailPiece.displayName = 'RailPiece';

export default RailPiece;
