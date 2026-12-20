'use client';

import { forwardRef } from 'react';
import Image from 'next/image';
import { RailProduct } from '@/features/products/types';
import { RAIL_LAYOUT } from '@/features/home/components/hanging-rail/rail-layout';
import { cn } from '@/lib/utils';

// One garment on the rail: the product's hanger photo (garment and hanger,
// background removed, hook at the top on the rod), or (none yet) its first
// photo as a framed card on two cords. The element is positioned by the rail (style written per frame);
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
    className='group absolute left-1/2 can-hover:hover:z-10 top-0 -ml-[calc(var(--rail-w)/2)] h-[calc(var(--rail-w)*1.3)] w-[var(--rail-w)] origin-[50%_2%] cursor-pointer select-none focus-visible:outline-none [will-change:transform]'
  >
    {product.cutout ? (
      <span
        // Zooms in under a mouse, from the hook so it stays on the rod
        className='absolute inset-x-0 block aspect-[4/5] origin-top transition-transform duration-500 ease-out can-hover:group-hover:scale-[1.12] motion-reduce:transition-none'
        style={{ top: `calc(var(--rail-w) * ${RAIL_LAYOUT.garmentTop})` }}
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
      <>
        {/* Two cords from the rod to the card */}
        <span
          className='absolute inset-x-[30%] top-[calc(var(--rail-w)*0.02)] border-x border-neutral-500'
          style={{
            height: `calc(var(--rail-w) * ${RAIL_LAYOUT.cardTop - 0.02})`,
          }}
        />
        <span
          className={cn(
            'absolute inset-x-[10%] block aspect-[4/5] origin-top overflow-hidden border border-brand-line bg-brand-photo transition-transform duration-500 ease-out can-hover:group-hover:scale-[1.08] motion-reduce:transition-none',
            'shadow-[0_18px_30px_-12px_rgba(0,0,0,0.3)]'
          )}
          style={{ top: `calc(var(--rail-w) * ${RAIL_LAYOUT.cardTop})` }}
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
      </>
    )}
  </button>
));
RailPiece.displayName = 'RailPiece';

export default RailPiece;
