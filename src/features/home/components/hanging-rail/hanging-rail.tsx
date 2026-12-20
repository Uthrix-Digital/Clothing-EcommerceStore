'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { RailProduct } from '@/features/products/types';
import { Bag } from '@/features/bag/types';
import RailPiece from '@/features/home/components/hanging-rail/rail-piece';
import RailQuickView from '@/features/home/components/hanging-rail/rail-quick-view';
import {
  pieceTransform,
  useHangingRail,
} from '@/features/home/components/hanging-rail/use-hanging-rail';
import {
  loopCopies,
  loopOffset,
} from '@/features/home/components/hanging-rail/rail-physics';
import { formatCurrency } from '@/lib/utils';

// Pieces that can show on each side of the centre on the widest screens
const VISIBLE_EACH_SIDE = 4;

// "The best sellers": the best selling products hanging on a rod. The rail
// slides one garment along every few seconds (they swing, then settle),
// loops forever, and can be dragged, swiped or stepped with the arrows or
// the keyboard. "View piece" (or a click on the centred garment) opens a
// quick view with options and Add to bag.
const HangingRail = ({
  products,
  bag,
  title,
  autoplayMs,
}: {
  products: RailProduct[];
  bag?: Bag;
  // Both set on /admin/banners/best-sellers
  title: string;
  autoplayMs: number;
}) => {
  const count = products.length;
  // Short lists repeat so the rod never shows an empty end
  const slots = count * loopCopies(count, VISIBLE_EACH_SIDE);
  const [quickView, setQuickView] = useState(false);
  // The product the quick view shows: set on open, so it doesn't flick
  // through the pieces the rail passes while it slides to the clicked one
  const [viewing, setViewing] = useState(0);

  const rail = useHangingRail({
    count,
    slots,
    interval: autoplayMs,
    paused: quickView,
  });
  const current = products[rail.active];

  // Where each piece starts (server render and first paint). Computed once:
  // after that the rail writes the positions itself.
  const initialStyles = useMemo(
    () =>
      Array.from({ length: slots }, (_, slot) =>
        pieceTransform(loopOffset(slot, 0, slots), 0)
      ),
    [slots]
  );

  if (count === 0 || !current) return null;

  return (
    <section
      aria-labelledby='best-sellers-title'
      className='flex flex-col gap-6 overflow-hidden !pb-0 !pt-20 [--rail-step:calc(var(--rail-w)*1.15)] [--rail-w:56vw] sm:[--rail-w:36vw] md:gap-8 md:!pt-32 md:[--rail-w:26vw] lg:[--rail-w:20vw] xl:[--rail-w:15.5rem]'
      {...rail.sectionHandlers}
    >
      <div className='wrapper !py-0'>
        <h2 id='best-sellers-title' className='section-title'>
          {title}
        </h2>
      </div>

      <div
        ref={rail.trackRef}
        role='region'
        aria-roledescription='carousel'
        aria-label={title}
        tabIndex={0}
        className='relative h-[calc(var(--rail-w)*1.34)] cursor-grab touch-pan-y select-none outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring active:cursor-grabbing'
        {...rail.trackHandlers}
      >
        {/* The rod, on the hooks' level */}
        <div
          aria-hidden='true'
          className='absolute inset-x-0 top-[calc(var(--rail-w)*0.022)] h-[3px] bg-gradient-to-b from-[#9a9a98] via-[#cfcfcd] to-[#7d7d7b] shadow-[0_2px_3px_rgba(0,0,0,0.15)]'
        />
        {Array.from({ length: slots }, (_, slot) => {
          const item = slot % count;
          const product = products[item];
          const offset = Math.abs(loopOffset(slot, 0, slots));
          return (
            <RailPiece
              key={slot}
              ref={rail.setPieceRef(slot)}
              product={product}
              copy={slot >= count}
              label={`${product.name}, ${item + 1} of ${count}`}
              eager={offset <= 2}
              initialStyle={initialStyles[slot]}
              onClick={() => {
                if (rail.consumeDrag()) return;
                // One click: bring it to the centre and open it at once
                if (!rail.isCentred(slot)) rail.goToSlot(slot);
                setViewing(item);
                setQuickView(true);
              }}
            />
          );
        })}
      </div>

      <div className='wrapper grid grid-cols-[1fr_auto] items-center gap-x-6 gap-y-5 !py-0 md:grid-cols-[1fr_auto_1fr]'>
        <div className='min-w-0'>
          <h3 className='truncate text-lg font-semibold uppercase tracking-[0.02em] text-brand-ink md:text-xl'>
            <Link
              href={`/product/${current.slug}`}
              className='underline-offset-4 hover:underline'
            >
              {current.name}
            </Link>
          </h3>
          <p className='text-sm text-brand-gray md:text-base'>
            {formatCurrency(current.price)}
          </p>
        </div>

        <div className='flex items-center gap-3'>
          <button
            type='button'
            onClick={rail.prev}
            aria-label='Previous garment'
            className='arrow-square'
          >
            <ChevronLeft className='size-4' strokeWidth={1.5} />
          </button>
          <span
            aria-live='polite'
            className='min-w-12 text-center text-xs tabular-nums tracking-[0.08em] text-brand-gray'
          >
            {rail.active + 1} / {count}
          </span>
          <button
            type='button'
            onClick={rail.next}
            aria-label='Next garment'
            className='arrow-square'
          >
            <ChevronRight className='size-4' strokeWidth={1.5} />
          </button>
        </div>

        <button
          type='button'
          onClick={() => {
            setViewing(rail.active);
            setQuickView(true);
          }}
          className='btn-pill-dark col-span-2 uppercase tracking-[0.12em] md:col-span-1 md:justify-self-end'
        >
          View piece
          <ArrowRight className='size-4' strokeWidth={1.5} />
        </button>
      </div>

      {/* Every product as a plain link, for search engines and screen
          reader users browsing the page */}
      <ul className='sr-only'>
        {products.map((product) => (
          <li key={product.id}>
            <Link href={`/product/${product.slug}`} tabIndex={-1}>
              {product.name}, {formatCurrency(product.price)}
            </Link>
          </li>
        ))}
      </ul>

      <RailQuickView
        products={products}
        index={viewing}
        open={quickView}
        onOpenChange={setQuickView}
        onPrev={() => {
          rail.prev();
          setViewing((index) => (index - 1 + count) % count);
        }}
        onNext={() => {
          rail.next();
          setViewing((index) => (index + 1) % count);
        }}
        bag={bag}
      />
    </section>
  );
};

export default HangingRail;
