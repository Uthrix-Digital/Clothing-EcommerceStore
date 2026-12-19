'use client';

import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
} from '@/components/ui/carousel';
import { formatCurrency } from '@/lib/utils';
import { useRail } from '@/features/home/components/use-rail';
import RailArrows from '@/features/home/components/rail-arrows';
import GoToShop from '@/features/home/components/go-to-shop';

export type HeroProduct = {
  id: string;
  slug: string;
  name: string;
  brand: string;
  price: string;
  image: string;
};

// Home hero from the Figma design. Left: `intro` (categories, search, the
// "New collection" title), then "Go To Shop" and the arrows. Right: the
// newest products, two photos at a time on desktop; phones scroll them
// sideways with their name and price under each photo.
const HeroShowcase = ({
  intro,
  products,
}: {
  intro: React.ReactNode;
  products: HeroProduct[];
}) => {
  const t = useTranslations('home.hero');
  const rail = useRail();

  const arrows = products.length > 2 && (
    <RailArrows
      {...rail}
      previousLabel={t('previous')}
      nextLabel={t('next')}
      className='hidden md:flex'
    />
  );

  return (
    <section className='wrapper grid grid-cols-[minmax(0,1fr)] gap-8 !pb-0 !pt-2 md:grid-cols-[minmax(0,0.85fr)_minmax(0,2fr)] md:gap-10 lg:gap-12'>
      <div className='flex flex-col justify-between gap-8'>
        {intro}
        <div className='hidden items-center gap-10 md:flex'>
          <GoToShop className='w-full max-w-[265px]' />
          {arrows}
        </div>
      </div>

      {products.length > 0 && (
        <Carousel
          setApi={rail.setApi}
          opts={{ align: 'start', containScroll: 'trimSnaps' }}
          aria-label={t('label')}
          className='-mr-5 md:mr-0 md:self-end'
        >
          <CarouselContent className='-ml-3 md:-ml-10'>
            {products.map((product, index) => (
              <CarouselItem
                key={product.id}
                className='basis-[46%] pl-3 sm:basis-[40%] md:basis-1/2 md:pl-10'
              >
                <Link href={`/product/${product.slug}`} className='group block'>
                  <span className='relative block aspect-[365/375] overflow-hidden border border-brand-line bg-brand-photo'>
                    <Image
                      src={product.image}
                      alt={product.name}
                      fill
                      sizes='(min-width: 768px) 34vw, 46vw'
                      {...(index < 2 && {
                        loading: 'eager' as const,
                        fetchPriority: index === 0 ? ('high' as const) : 'auto',
                      })}
                      className='object-cover transition-transform duration-700 ease-out motion-safe:group-hover:scale-[1.03]'
                    />
                  </span>
                  {/* Phones: name and price under the photo */}
                  <span className='mt-2 flex flex-col gap-0.5 md:hidden'>
                    <span className='truncate text-[11px] text-brand-gray'>
                      {product.brand}
                    </span>
                    <span className='flex items-start justify-between gap-2 text-[13px] text-brand-ink'>
                      <span className='line-clamp-1 font-medium'>
                        {product.name}
                      </span>
                      <span className='shrink-0'>
                        {formatCurrency(product.price)}
                      </span>
                    </span>
                  </span>
                </Link>
              </CarouselItem>
            ))}
          </CarouselContent>
        </Carousel>
      )}

      <GoToShop className='w-full max-w-[200px] md:hidden' />
    </section>
  );
};

export default HeroShowcase;
