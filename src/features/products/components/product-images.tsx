'use client';
import { useTranslations } from 'next-intl';
import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { Maximize2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';

type Swatch = { name: string; hex: string };

// `action` (the watchlist heart) sits on the main image: top right on phones,
// under the zoom button from md up. Pass `index` + `onIndexChange` to control
// which photo shows (the product page does, to follow the colour pick);
// `swatches[i]` marks photo i as a colour's photo on its thumbnail.
const ProductImages = ({
  images,
  name,
  action,
  index,
  onIndexChange,
  swatches,
}: {
  images: string[];
  name?: string;
  action?: React.ReactNode;
  index?: number;
  onIndexChange?: (index: number) => void;
  swatches?: (Swatch | null | undefined)[];
}) => {
  const t = useTranslations('product');
  name ??= t('imageFallback');
  const [own, setOwn] = useState(0);
  const current = Math.min(index ?? own, Math.max(images.length - 1, 0));
  const [slide, setSlide] = useState(current);
  const scrollerRef = useRef<HTMLDivElement>(null);

  const select = (next: number) => {
    setOwn(next);
    onIndexChange?.(next);
  };

  // Phones: move the swipe strip when the photo is picked from outside (a
  // colour pick)
  useEffect(() => {
    const el = scrollerRef.current;
    if (!el || el.clientWidth === 0) return;
    if (Math.round(el.scrollLeft / el.clientWidth) === current) return;
    el.scrollTo({ left: current * el.clientWidth, behavior: 'smooth' });
  }, [current]);

  const alt = (i: number) => {
    const swatch = swatches?.[i];
    const base = swatch ? `${name}, ${swatch.name}` : name;
    return i === 0 ? base : t('imageAlt', { base, n: i + 1 });
  };

  return (
    <>
      {/* Phones: swipe between images (CSS scroll snap), dots show where
          you are */}
      <div className='relative md:hidden'>
        <div
          ref={scrollerRef}
          onScroll={(e) => {
            const el = e.currentTarget;
            const at = Math.round(el.scrollLeft / el.clientWidth);
            setSlide(at);
            // Report only once the swipe has settled on a photo
            if (
              at !== current &&
              Math.abs(el.scrollLeft - at * el.clientWidth) < 2
            ) {
              select(at);
            }
          }}
          className='flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain rounded-2xl bg-muted [scrollbar-width:none] [&::-webkit-scrollbar]:hidden'
        >
          {images.map((image, i) => (
            <div
              key={image}
              className='relative aspect-square w-full shrink-0 snap-center'
            >
              <Image
                src={image}
                alt={alt(i)}
                fill
                preload={i === 0}
                sizes='100vw'
                className='object-cover'
              />
            </div>
          ))}
        </div>
        {action && <div className='absolute right-3 top-3'>{action}</div>}
        {images.length > 1 && (
          <div
            aria-hidden
            className='pointer-events-none absolute inset-x-0 bottom-3 flex justify-center gap-1.5'
          >
            {images.map((image, i) => (
              <span
                key={image}
                className={cn(
                  'h-2 rounded-full transition-all',
                  slide === i ? 'w-5 bg-brand-teal' : 'w-2 bg-brand-ink/25'
                )}
              />
            ))}
          </div>
        )}
      </div>

      <div className='hidden flex-col gap-5 md:flex'>
        <div className='relative aspect-square w-full overflow-hidden rounded-[24px] bg-muted'>
          <Image
            src={images[current]}
            alt={alt(current)}
            fill
            preload
            sizes='(min-width: 1024px) 610px, 100vw'
            className='object-cover'
          />
          <Dialog>
            <DialogTrigger
              aria-label={t('viewLarger')}
              className='absolute right-5 top-5 flex size-9 items-center justify-center rounded-full border border-brand-line bg-white text-brand-navy transition-colors hover:border-brand-teal hover:text-brand-teal'
            >
              <Maximize2 className='size-4' strokeWidth={2} />
            </DialogTrigger>
            {action && <div className='absolute right-5 top-16'>{action}</div>}
            <DialogContent className='max-w-3xl p-2'>
              <DialogTitle className='sr-only'>{alt(current)}</DialogTitle>
              <div className='relative aspect-square w-full'>
                <Image
                  src={images[current]}
                  alt={alt(current)}
                  fill
                  sizes='768px'
                  className='rounded-lg object-contain'
                />
              </div>
            </DialogContent>
          </Dialog>
        </div>
        {images.length > 1 && (
          <div className='grid grid-cols-4 gap-3 lg:grid-cols-5'>
            {images.map((image, i) => {
              const swatch = swatches?.[i];
              return (
                <button
                  key={image}
                  type='button'
                  aria-label={
                    swatch
                      ? t('showImageColor', { n: i + 1, color: swatch.name })
                      : t('showImage', { n: i + 1 })
                  }
                  aria-current={current === i}
                  onClick={() => select(i)}
                  className={cn(
                    'relative aspect-square overflow-hidden rounded-xl border-2 bg-muted transition-colors',
                    current === i
                      ? 'border-brand-teal'
                      : 'border-brand-line hover:border-brand-teal/60'
                  )}
                >
                  <Image
                    src={image}
                    alt=''
                    fill
                    sizes='200px'
                    className='object-cover'
                  />
                  {swatch && (
                    <span
                      aria-hidden
                      title={swatch.name}
                      className='absolute bottom-1.5 right-1.5 size-3.5 rounded-full border-2 border-white shadow'
                      style={{ backgroundColor: swatch.hex }}
                    />
                  )}
                </button>
              );
            })}
          </div>
        )}
      </div>
    </>
  );
};

export default ProductImages;
