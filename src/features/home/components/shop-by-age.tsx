import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { cn } from '@/lib/utils';
import { StoreAgeRange } from '@/features/age-ranges/types';
import { ageRangeName } from '@/features/age-ranges/format';
import AgeRangeBlob from '@/features/age-ranges/components/age-range-blob';
import SectionHeading from '@/features/home/components/section-heading';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from '@/components/ui/carousel';

// How many ranges fit in one row on large screens; fewer are centred
const PER_ROW_LG = 5;

const arrowClass =
  'size-10 border-0 bg-brand-teal text-white shadow-md hover:bg-brand-teal-deep hover:text-white disabled:hidden max-md:hidden';

// "Shop by age": each age range's photo in a coloured blob with the ages
// underneath, linking to the shop filtered by that range. Scrolls like
// "Shop by category" when there are more than fit. Managed on
// /admin/age-ranges; hidden when no range has products.
const ShopByAge = ({ ageRanges }: { ageRanges: StoreAgeRange[] }) => {
  const t = useTranslations('home.ages');
  if (ageRanges.length === 0) return null;

  return (
    <section className='wrapper flex flex-col gap-6 !pb-0 !pt-16 md:gap-10 md:!pt-24'>
      <SectionHeading
        title={t('title')}
        subtitle={t('subtitle')}
      />
      <Carousel opts={{ align: 'start', dragFree: true }} className='md:px-6'>
        <CarouselContent
          className={cn(ageRanges.length <= PER_ROW_LG && 'lg:justify-center')}
        >
          {ageRanges.map((range, i) => (
            <CarouselItem
              key={range.id}
              className='basis-[42%] sm:basis-1/3 md:basis-1/4 lg:basis-1/5'
            >
              <Link
                href={`/search?age=${encodeURIComponent(range.slug)}`}
                aria-label={t('shopAges', { range: ageRangeName(range) })}
                className='group flex flex-col items-center gap-3 rounded-2xl pt-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring'
              >
                <AgeRangeBlob
                  id={range.id}
                  image={range.image}
                  label={range.label}
                  alt=''
                  index={i}
                  className='max-w-[190px] transition-transform duration-300 group-hover:-translate-y-1.5'
                />
                <span className='flex flex-col items-center leading-tight text-brand-navy transition-colors group-hover:text-brand-teal'>
                  <span className='text-xl font-bold md:text-2xl'>
                    {range.label}
                  </span>
                  {range.unit && (
                    <span className='text-sm font-bold'>{range.unit}</span>
                  )}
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

export default ShopByAge;
