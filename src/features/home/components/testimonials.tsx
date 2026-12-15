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

// Avatar circles without a photo cycle through the brand pastels
const INITIAL_TINTS = [
  'bg-brand-sky text-[#2E7FA8]',
  'bg-brand-lilac text-[#8E44AD]',
  'bg-brand-mint text-[#2F8A2A]',
  'bg-brand-peach text-[#C2570A]',
];

const arrowClass =
  'flex size-10 items-center justify-center rounded-full border border-brand-line bg-white text-brand-navy transition-colors hover:border-brand-teal hover:bg-brand-teal hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring';

// Customer reviews an admin picked in /admin/reviews. With none picked the
// section is left out.
const Testimonials = ({ reviews }: { reviews: FeaturedReview[] }) => {
  const t = useTranslations('home.testimonials');
  const [api, setApi] = useState<CarouselApi>();

  if (reviews.length === 0) return null;

  // Looping needs more cards than fit on screen (3 on desktop)
  const loop = reviews.length > 3;

  return (
    <section className='wrapper flex flex-col gap-10 !pb-0 !pt-16 md:gap-12 md:!pt-24'>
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
                <ChevronLeftIcon className='size-5' />
              </button>
              <button
                type='button'
                onClick={() => api?.scrollNext()}
                aria-label={t('next')}
                className={arrowClass}
              >
                <ChevronRightIcon className='size-5' />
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
              <figure className='relative flex h-full flex-col gap-5 rounded-2xl border border-brand-line bg-white p-6 transition-shadow hover:shadow-card md:p-7'>
                <QuoteIcon
                  aria-hidden='true'
                  className='absolute right-6 top-6 size-10 fill-brand-teal-soft text-brand-teal-soft'
                />
                <div>
                  <Rating value={review.rating} />
                  <span className='sr-only'>
                    {t('stars', { rating: review.rating })}
                  </span>
                </div>
                <blockquote className='line-clamp-4 flex-1 text-[15px] leading-relaxed text-brand-body'>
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
                        'flex-center size-11 rounded-full text-lg font-bold',
                        INITIAL_TINTS[i % INITIAL_TINTS.length]
                      )}
                    >
                      {nameInitial(review.name)}
                    </span>
                  )}
                  <span className='font-bold leading-tight text-brand-navy'>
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
