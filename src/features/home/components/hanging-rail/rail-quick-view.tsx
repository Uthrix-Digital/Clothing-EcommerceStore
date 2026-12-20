'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
} from '@/components/ui/sheet';
import {
  ProductAddToBag,
  ProductOptionPicker,
  ProductSelection,
} from '@/features/products/components/product-purchase';
import { RailProduct } from '@/features/products/types';
import { Bag } from '@/features/bag/types';
import { track } from '@/features/analytics/track';
import { formatCurrency } from '@/lib/utils';

// "View piece": the whole page blurs behind the centred garment, shown big,
// with a side panel of its details, options and Add to bag, so the
// customer can buy without leaving the home page. The arrows move the
// rail too.
const RailQuickView = ({
  products,
  index,
  open,
  onOpenChange,
  onPrev,
  onNext,
  bag,
}: {
  products: RailProduct[];
  index: number;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onPrev: () => void;
  onNext: () => void;
  bag?: Bag;
}) => {
  const product = products[index];

  useEffect(() => {
    if (!open || !product) return;
    track({
      name: 'view_item',
      value: Number(product.price),
      items: [
        {
          id: product.id,
          name: product.name,
          category: product.category,
          price: Number(product.price),
          quantity: 1,
        },
      ],
    });
  }, [open, product]);

  if (!product) return null;
  const href = `/product/${product.slug}`;

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side='right'
        className='w-full gap-0 overflow-y-auto border-0 bg-white/85 p-0 shadow-none outline-none backdrop-blur-md data-[side=right]:w-full data-[side=right]:sm:max-w-none md:flex-row md:overflow-hidden'
      >
        {/* The garment, big, over the blurred page */}
        <div className='relative h-[55vh] w-full shrink-0 md:h-full md:flex-1'>
          <Image
            key={product.id}
            src={product.cutout ?? product.image}
            alt={product.name}
            fill
            priority
            sizes='(min-width: 768px) calc(100vw - 28rem), 100vw'
            className={
              product.cutout
                ? 'object-contain px-6 pb-4 pt-8 [filter:drop-shadow(0_28px_24px_rgba(0,0,0,0.18))] md:px-16 md:py-12'
                : 'object-contain p-6 md:p-16'
            }
          />
        </div>

        <div className='flex min-h-0 flex-col border-t border-brand-line bg-white md:h-full md:w-[28rem] md:shrink-0 md:border-l md:border-t-0'>
          <div className='flex flex-1 flex-col gap-5 p-6 md:overflow-y-auto md:p-10'>
            <div className='flex items-center gap-3 pr-10'>
              <button
                type='button'
                onClick={onPrev}
                aria-label='Previous garment'
                className='arrow-square size-8'
              >
                <ChevronLeft className='size-4' strokeWidth={1.5} />
              </button>
              <span className='text-xs tabular-nums tracking-[0.08em] text-brand-gray'>
                {index + 1} / {products.length}
              </span>
              <button
                type='button'
                onClick={onNext}
                aria-label='Next garment'
                className='arrow-square size-8'
              >
                <ChevronRight className='size-4' strokeWidth={1.5} />
              </button>
            </div>

            <div className='flex flex-col gap-2'>
              <p className='text-xs uppercase tracking-[0.08em] text-brand-gray'>
                {product.brand}
              </p>
              <SheetTitle className='display-title text-2xl md:text-3xl'>
                {product.name}
              </SheetTitle>
              <p className='text-lg text-brand-ink'>
                {formatCurrency(product.price)}
              </p>
              <p className='text-xs uppercase tracking-[0.08em] text-brand-gray'>
                {product.stock > 0 ? 'In stock' : 'Sold out'}
              </p>
            </div>

            <SheetDescription className='text-[15px] leading-relaxed text-brand-body'>
              {product.description}
            </SheetDescription>

            {/* Keyed by product so a new garment starts with nothing picked */}
            <ProductSelection key={product.id} options={product.options}>
              <ProductOptionPicker />
              {product.stock > 0 && (
                <div className='pt-1'>
                  <ProductAddToBag
                    bag={bag}
                    size='lg'
                    item={{
                      productId: product.id,
                      name: product.name,
                      slug: product.slug,
                      price: product.price,
                      qty: 1,
                      image: product.image,
                    }}
                  />
                </div>
              )}
            </ProductSelection>

            <Link
              href={href}
              className='flex w-fit items-center gap-2 text-sm tracking-[0.04em] text-brand-ink underline-offset-4 hover:underline'
            >
              Full details
              <ArrowRight className='size-4' strokeWidth={1.5} />
            </Link>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
};

export default RailQuickView;
