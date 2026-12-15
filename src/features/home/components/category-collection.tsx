import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { cn } from '@/lib/utils';
import { categoryPath } from '@/lib/sitemap';
import { StoreCategory } from '@/features/categories/types';
import CategoryIcon from '@/features/categories/components/category-icon';
import SectionHeading from '@/features/home/components/section-heading';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from '@/components/ui/carousel';

// How many categories fit in one row on large screens; fewer are centred
const PER_ROW_LG = 6;

const arrowClass =
  'size-10 border-0 bg-brand-teal text-white shadow-md hover:bg-brand-teal-deep hover:text-white disabled:hidden max-md:hidden';

// "Shop by category", right under the hero: each category's uploaded image
// with its name underneath, in a carousel that scrolls (arrows on md+,
// swipe on phones) when there are more than fit. Categories, their order
// and images are managed on /admin/categories.
const CategoryCollection = ({
  categories,
}: {
  categories: StoreCategory[];
}) => {
  const t = useTranslations('home.categories');
  if (categories.length === 0) return null;

  return (
    <section className='wrapper flex flex-col gap-6 !pb-2 !pt-8 md:gap-8 md:!pb-4 md:!pt-10'>
      <SectionHeading
        title={t('title')}
        subtitle={t('subtitle')}
      />
      <Carousel opts={{ align: 'start', dragFree: true }} className='md:px-6'>
        <CarouselContent
          className={cn(categories.length <= PER_ROW_LG && 'lg:justify-center')}
        >
          {categories.map((x, i) => (
            <CarouselItem
              key={x.id}
              className='basis-1/3 sm:basis-1/4 md:basis-1/5 lg:basis-1/6'
            >
              <Link
                href={categoryPath(x.slug)}
                className='group flex flex-col items-center gap-3 rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring'
              >
                <CategoryIcon
                  icon={x.icon}
                  name={x.name}
                  index={i}
                  sizes='(min-width: 1024px) 180px, (min-width: 640px) 25vw, 33vw'
                  className='max-w-[160px] transition-transform duration-300 group-hover:-translate-y-1.5'
                />
                <span className='text-center text-sm font-bold leading-tight text-brand-navy transition-colors group-hover:text-brand-teal md:text-base'>
                  {x.name}
                </span>
              </Link>
            </CarouselItem>
          ))}
        </CarouselContent>
        <CarouselPrevious className={cn(arrowClass, '-left-2')} />
        <CarouselNext className={cn(arrowClass, '-right-2')} />
      </Carousel>
    </section>
  );
};

export default CategoryCollection;
