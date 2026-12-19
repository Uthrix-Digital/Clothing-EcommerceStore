'use client';
import { useTranslations } from 'next-intl';
import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import Image from 'next/image';
import { Maximize2, Play } from 'lucide-react';
import { cn } from '@/lib/utils';
import GalleryVideo from '@/features/products/components/gallery-video';
import { clockDuration, GallerySlide } from '@/features/products/videos';
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';

type Swatch = { name: string; hex: string };

// The phone strip and the desktop view are both in the page (CSS shows one).
// A clip plays only in the one on screen, so the hidden copy never loads it.
const DESKTOP = '(min-width: 768px)';
const subscribeDesktop = (onChange: () => void) => {
  const query = window.matchMedia(DESKTOP);
  query.addEventListener('change', onChange);
  return () => query.removeEventListener('change', onChange);
};
const useIsDesktop = () =>
  useSyncExternalStore(
    subscribeDesktop,
    () => window.matchMedia(DESKTOP).matches,
    () => false
  );

// `action` (the watchlist heart) sits on the main image: top right on phones,
// under the zoom button from md up. Pass `index` + `onIndexChange` to control
// which slide shows (the product page does, to follow the colour pick);
// `swatches[i]` marks slide i as a colour's photo on its thumbnail. Slides
// are photos or short video clips (GalleryVideo).
const ProductImages = ({
  slides,
  name,
  action,
  index,
  onIndexChange,
  swatches,
}: {
  slides: GallerySlide[];
  name?: string;
  action?: React.ReactNode;
  index?: number;
  onIndexChange?: (index: number) => void;
  swatches?: (Swatch | null | undefined)[];
}) => {
  const t = useTranslations('product');
  name ??= t('imageFallback');
  const [own, setOwn] = useState(0);
  const current = Math.min(index ?? own, Math.max(slides.length - 1, 0));
  const [slide, setSlide] = useState(current);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const isDesktop = useIsDesktop();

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

  // Photos and clips are numbered apart: "image 3", "video 1"
  const numberOf = (i: number) =>
    slides.slice(0, i + 1).filter((s) => s.type === slides[i].type).length;

  const alt = (i: number) => {
    if (slides[i].type === 'video') {
      return t('videoLabel', { name, n: numberOf(i) });
    }
    const swatch = swatches?.[i];
    const base = swatch ? `${name}, ${swatch.name}` : name;
    const n = numberOf(i);
    return n === 1 ? base : t('imageAlt', { base, n });
  };

  const shown = slides[current];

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
          className='flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain border border-brand-line bg-brand-photo [scrollbar-width:none] [&::-webkit-scrollbar]:hidden'
        >
          {slides.map((item, i) => (
            <div
              key={item.src}
              className='relative aspect-[4/5] w-full shrink-0 snap-center'
            >
              {item.type === 'video' ? (
                <GalleryVideo
                  video={item}
                  label={alt(i)}
                  active={!isDesktop && slide === i}
                />
              ) : (
                <Image
                  src={item.src}
                  alt={alt(i)}
                  fill
                  preload={i === 0}
                  sizes='100vw'
                  className='object-cover'
                />
              )}
            </div>
          ))}
        </div>
        {action && <div className='absolute right-3 top-3'>{action}</div>}
        {slides.length > 1 && (
          <div
            aria-hidden
            className='pointer-events-none absolute inset-x-0 bottom-3 flex justify-center gap-1.5'
          >
            {slides.map((item, i) => (
              <span
                key={item.src}
                className={cn(
                  'h-0.5 transition-all',
                  slide === i ? 'w-6 bg-brand-ink' : 'w-3 bg-brand-ink/25'
                )}
              />
            ))}
          </div>
        )}
      </div>

      {/* Desktop: the photo with a column of thumbnails beside it */}
      <div
        className={cn(
          'hidden gap-5 md:grid lg:gap-8',
          slides.length > 1 &&
            'md:grid-cols-[minmax(0,1fr)_72px] lg:grid-cols-[minmax(0,1fr)_64px]'
        )}
      >
        <div className='relative aspect-[4/5] w-full overflow-hidden border border-brand-line bg-brand-photo'>
          {shown.type === 'video' ? (
            <>
              <GalleryVideo
                key={shown.src}
                video={shown}
                label={alt(current)}
                active={isDesktop}
              />
              {action && <div className='absolute right-5 top-5'>{action}</div>}
            </>
          ) : (
            <>
              <Image
                src={shown.src}
                alt={alt(current)}
                fill
                preload
                sizes='(min-width: 1024px) 610px, 100vw'
                className='object-cover'
              />
              <Dialog>
                <DialogTrigger
                  aria-label={t('viewLarger')}
                  className='absolute right-4 top-4 flex size-9 items-center justify-center bg-white/90 text-brand-ink transition-colors hover:bg-brand-ink hover:text-white'
                >
                  <Maximize2 className='size-4' strokeWidth={1.5} />
                </DialogTrigger>
                {action && (
                  <div className='absolute right-5 top-16'>{action}</div>
                )}
                <DialogContent className='max-w-3xl p-2'>
                  <DialogTitle className='sr-only'>{alt(current)}</DialogTitle>
                  <div className='relative aspect-square w-full'>
                    <Image
                      src={shown.src}
                      alt={alt(current)}
                      fill
                      sizes='768px'
                      className='object-contain'
                    />
                  </div>
                </DialogContent>
              </Dialog>
            </>
          )}
        </div>
        {slides.length > 1 && (
          <div className='flex max-h-full flex-col gap-3 overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden'>
            {slides.map((item, i) => {
              const swatch = swatches?.[i];
              const n = numberOf(i);
              return (
                <button
                  key={item.src}
                  type='button'
                  aria-label={
                    item.type === 'video'
                      ? t('showVideo', { n })
                      : swatch
                        ? t('showImageColor', { n, color: swatch.name })
                        : t('showImage', { n })
                  }
                  aria-current={current === i}
                  onClick={() => select(i)}
                  className={cn(
                    'relative aspect-[4/5] w-full shrink-0 overflow-hidden border bg-brand-photo transition-opacity',
                    current === i
                      ? 'border-brand-ink'
                      : 'border-brand-line opacity-60 hover:opacity-100'
                  )}
                >
                  <Image
                    src={item.type === 'video' ? item.poster : item.src}
                    alt=''
                    fill
                    sizes='200px'
                    className='object-cover'
                  />
                  {item.type === 'video' && (
                    <>
                      <span
                        aria-hidden
                        className='absolute inset-0 flex items-center justify-center bg-brand-navy/15'
                      >
                        <span className='flex size-9 items-center justify-center rounded-full bg-white/90 text-brand-ink'>
                          <Play className='ml-0.5 size-4 fill-current' />
                        </span>
                      </span>
                      {item.duration > 0 && (
                        <span
                          aria-hidden
                          className='absolute bottom-1.5 right-1.5 bg-brand-navy/80 px-1.5 text-[11px] font-bold leading-5 text-white'
                        >
                          {clockDuration(item.duration)}
                        </span>
                      )}
                    </>
                  )}
                  {swatch && (
                    <span
                      aria-hidden
                      title={swatch.name}
                      className='absolute bottom-1.5 right-1.5 size-3.5 border border-white'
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
