'use client';

import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
} from '@/components/ui/carousel';
import ProductCard from '@/features/products/components/product-card';
import { Product } from '@/features/products/types';
import { Bag } from '@/features/bag/types';
import { useRail } from '@/features/home/components/use-rail';
import RailArrows from '@/features/home/components/rail-arrows';

// "New this week" from the design: a sideways row of the newest products
// (a little over 4 on desktop) with square arrows under it.
const NewThisWeek = ({ products, bag }: { products: Product[]; bag?: Bag }) => {
  const t = useTranslations('home.newThisWeek');
  const rail = useRail();
  if (products.length === 0) return null;

  return (
    <section className='flex flex-col gap-6 overflow-hidden !pb-0 !pt-20 md:gap-8 md:!pt-32'>
      <div className='wrapper flex items-end justify-between gap-6 !py-0'>
        <h2 className='display-title text-[34px] md:text-5xl'>
          {t.rich('title', { br: () => <br /> })}
          <sup className='ml-1 align-super text-base font-bold tracking-normal text-brand-accent md:text-xl'>
            ({products.length})
          </sup>
        </h2>
        <Link
          href='/search?sort=newest'
          className='shrink-0 pb-1 text-sm tracking-[0.04em] text-brand-gray underline-offset-4 hover:text-brand-ink hover:underline md:text-base'
        >
          {t('seeAll')}
        </Link>
      </div>
      <div className='wrapper !py-0'>
        <Carousel
          setApi={rail.setApi}
          opts={{ align: 'start', containScroll: 'trimSnaps' }}
          aria-label={t('label')}
          className='-mr-5 md:-mr-10 xl:mr-[calc((100vw-80rem)/-2-2.5rem)]'
        >
          <CarouselContent className='-ml-3 md:-ml-6'>
            {products.map((product) => (
              <CarouselItem
                key={product.id}
                className='basis-[46%] pl-3 sm:basis-[32%] md:pl-6 lg:basis-[24%] xl:basis-[23.5%]'
              >
                <ProductCard
                  product={product}
                  bag={bag}
                  withAddToBag
                  sizes='(min-width: 1024px) 300px, (min-width: 640px) 32vw, 46vw'
                />
              </CarouselItem>
            ))}
          </CarouselContent>
        </Carousel>
      </div>
      <RailArrows
        {...rail}
        previousLabel={t('previous')}
        nextLabel={t('next')}
        className='justify-center'
      />
    </section>
  );
};

export default NewThisWeek;
