'use client';

import { useTranslations } from 'next-intl';
import { useState } from 'react';
import Image from 'next/image';
import { ChevronLeftIcon, ChevronRightIcon, QuoteIcon } from 'lucide-react';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  type CarouselApi,
} from '@/components/ui/carousel';
import SectionHeading from '@/features/home/components/section-heading';
import Rating from '@/features/products/components/rating';
import { nameInitial } from '@/features/reviews/display';
import { FeaturedReview } from '@/features/reviews/types';
import { cn } from '@/lib/utils';

// Avatar circles without a photo alternate between ink and grey
const INITIAL_TINTS = [
  'bg-brand-ink text-white',
  'bg-[#D9D9D7] text-brand-ink',
];

const arrowClass = 'arrow-square';

// Customer reviews an admin picked in /admin/reviews. With none picked the
// section is left out.
const Testimonials = ({ reviews }: { reviews: FeaturedReview[] }) => {
  const t = useTranslations('home.testimonials');
  const [api, setApi] = useState<CarouselApi>();

  if (reviews.length === 0) return null;

  // Looping needs more cards than fit on screen (3 on desktop)
  const loop = reviews.length > 3;

  return (
    <section className='wrapper flex flex-col gap-10 !pb-0 !pt-20 md:gap-12 md:!pt-32'>
      <SectionHeading
        align='left'
        title={t('title')}
        subtitle={t('subtitle')}
        aside={
          reviews.length > 1 && (
            <div className='hidden gap-2 md:flex'>
              <button
                type='button'
                onClick={() => api?.scrollPrev()}
                aria-label={t('previous')}
                className={arrowClass}
              >
                <ChevronLeftIcon className='size-4' strokeWidth={1.5} />
              </button>
              <button
                type='button'
                onClick={() => api?.scrollNext()}
                aria-label={t('next')}
                className={arrowClass}
              >
                <ChevronRightIcon className='size-4' strokeWidth={1.5} />
              </button>
            </div>
          )
        }
      />
      <Carousel setApi={setApi} opts={{ loop, align: 'start' }}>
        <CarouselContent className='-ml-5'>
          {reviews.map((review, i) => (
            <CarouselItem
              key={review.id}
              className='basis-[88%] pl-5 sm:basis-1/2 lg:basis-1/3'
            >
              <figure className='relative flex h-full flex-col gap-5 border border-brand-line bg-white/50 p-6 transition-colors hover:border-brand-ink/40 md:p-8'>
                <QuoteIcon
                  aria-hidden='true'
                  className='absolute right-6 top-6 size-8 fill-[#DCDCDA] text-[#DCDCDA]'
                />
                <div>
                  <Rating value={review.rating} />
                  <span className='sr-only'>
                    {t('stars', { rating: review.rating })}
                  </span>
                </div>
                <blockquote className='line-clamp-4 flex-1 text-[15px] leading-relaxed tracking-[0.01em] text-brand-ink/80'>
                  &ldquo;{review.quote}&rdquo;
                </blockquote>
                <figcaption className='flex items-center gap-3 border-t border-brand-line pt-5'>
                  {review.avatar ? (
                    <Image
                      src={review.avatar}
                      alt=''
                      width={44}
                      height={44}
                      className='size-11 rounded-full object-cover'
                    />
                  ) : (
                    <span
                      aria-hidden='true'
                      className={cn(
                        'flex-center size-11 rounded-full text-base font-medium',
                        INITIAL_TINTS[i % INITIAL_TINTS.length]
                      )}
                    >
                      {nameInitial(review.name)}
                    </span>
                  )}
                  <span className='text-sm uppercase leading-tight tracking-[0.08em] text-brand-ink'>
                    {review.name}
                  </span>
                </figcaption>
              </figure>
            </CarouselItem>
          ))}
        </CarouselContent>
      </Carousel>
    </section>
  );
};

export default Testimonials;
