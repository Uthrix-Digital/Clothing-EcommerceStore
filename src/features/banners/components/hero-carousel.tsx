'use client';

import { useTranslations } from 'next-intl';
import { useCallback, useEffect, useState } from 'react';
import { getImageProps } from 'next/image';
import { Link } from '@/i18n/navigation';
import Autoplay from 'embla-carousel-autoplay';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import {
  Carousel,
  CarouselApi,
  CarouselContent,
  CarouselItem,
} from '@/components/ui/carousel';
import { cn } from '@/lib/utils';
import { HERO_AUTOPLAY_MS } from '@/features/banners/constants';

type Slide = {
  id: string;
  title: string;
  image: string;
  mobileImage: string | null;
  link: string | null;
};

// Phones get the mobile image (4:3) when there is one; otherwise every
// screen shows the desktop image in its wide frame. One <picture>, so the
// browser downloads only the image for the current screen. The first
// slide is the page's LCP image: fetched eagerly at high priority.
const SlideImages = ({ slide, eager }: { slide: Slide; eager: boolean }) => {
  const common = {
    alt: slide.title,
    fill: true,
    sizes: '100vw',
    ...(eager
      ? { loading: 'eager' as const, fetchPriority: 'high' as const }
      : {}),
  };
  const { props: img } = getImageProps({ ...common, src: slide.image });
  const mobile = slide.mobileImage
    ? getImageProps({ ...common, src: slide.mobileImage }).props.srcSet
    : undefined;

  return (
    <div
      className={cn(
        'relative w-full md:aspect-[1920/600]',
        slide.mobileImage ? 'aspect-[4/3]' : 'aspect-[1920/600]'
      )}
    >
      <picture>
        {mobile && (
          <source media='(max-width: 767px)' srcSet={mobile} sizes='100vw' />
        )}
        {/* eslint-disable-next-line @next/next/no-img-element -- props come from getImageProps */}
        <img {...img} alt={slide.title} className='object-cover' />
      </picture>
    </div>
  );
};

const SlideLink = ({ slide, eager }: { slide: Slide; eager: boolean }) => {
  const images = <SlideImages slide={slide} eager={eager} />;
  if (!slide.link) return images;

  return slide.link.startsWith('/') ? (
    <Link href={slide.link} className='block'>
      {images}
    </Link>
  ) : (
    <a
      href={slide.link}
      target='_blank'
      rel='noopener noreferrer'
      className='block'
    >
      {images}
    </a>
  );
};

const arrowClass =
  'flex-center absolute top-1/2 z-10 size-9 -translate-y-1/2 bg-white/85 text-brand-ink backdrop-blur-sm transition hover:bg-brand-ink hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-ink md:size-11';

// Campaign banners under the home hero: admin-managed slides that advance every HERO_AUTOPLAY_MS,
// pause while hovered, and keep going after a manual move.
const HeroCarousel = ({ slides }: { slides: Slide[] }) => {
  const t = useTranslations('home.carousel');
  const [api, setApi] = useState<CarouselApi>();
  const [selected, setSelected] = useState(0);
  const multiple = slides.length > 1;

  useEffect(() => {
    if (!api) return;
    const onSelect = () => setSelected(api.selectedScrollSnap());
    onSelect();
    api.on('select', onSelect);
    return () => {
      api.off('select', onSelect);
    };
  }, [api]);

  // A click restarts the timer so the new slide gets its full time
  const go = useCallback(
    (move: () => void) => {
      move();
      api?.plugins().autoplay?.reset();
    },
    [api]
  );

  return (
    <section
      aria-roledescription='carousel'
      aria-label={t('label')}
      className='wrapper !pb-0 !pt-20 md:!pt-32'
    >
      <Carousel
        setApi={setApi}
        opts={{ loop: multiple, active: multiple }}
        plugins={
          multiple
            ? [
                Autoplay({
                  delay: HERO_AUTOPLAY_MS,
                  stopOnInteraction: false,
                  stopOnMouseEnter: true,
                }),
              ]
            : []
        }
        className='relative overflow-hidden border border-brand-line bg-brand-photo'
      >
        <CarouselContent className='ml-0'>
          {slides.map((slide, index) => (
            <CarouselItem
              key={slide.id}
              className='pl-0'
              aria-roledescription='slide'
              aria-label={t('position', { n: index + 1, total: slides.length })}
            >
              <SlideLink slide={slide} eager={index === 0} />
            </CarouselItem>
          ))}
        </CarouselContent>

        {multiple && (
          <>
            <button
              type='button'
              aria-label={t('previous')}
              onClick={() => go(() => api?.scrollPrev())}
              className={cn(arrowClass, 'left-3 md:left-6')}
            >
              <ChevronLeft className='size-5' strokeWidth={1.5} />
            </button>
            <button
              type='button'
              aria-label={t('next')}
              onClick={() => go(() => api?.scrollNext())}
              className={cn(arrowClass, 'right-3 md:right-6')}
            >
              <ChevronRight className='size-5' strokeWidth={1.5} />
            </button>
            <div className='absolute inset-x-0 bottom-2 flex justify-center gap-2 md:bottom-4'>
              {slides.map((slide, index) => (
                <button
                  key={slide.id}
                  type='button'
                  aria-label={t('goTo', { n: index + 1 })}
                  aria-current={index === selected}
                  onClick={() => go(() => api?.scrollTo(index))}
                  className={cn(
                    'h-0.5 bg-white/70 transition-all',
                    index === selected ? 'w-8 bg-brand-ink' : 'w-4'
                  )}
                />
              ))}
            </div>
          </>
        )}
      </Carousel>
    </section>
  );
};

export default HeroCarousel;
