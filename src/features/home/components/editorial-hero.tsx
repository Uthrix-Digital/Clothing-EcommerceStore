import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { categoryPath } from '@/lib/sitemap';
import Search from '@/components/layout/header/search';
import HeroShowcase, {
  type HeroProduct,
} from '@/features/home/components/hero-showcase';
import type { StoreCategory } from '@/features/categories/types';

// Most categories the hero lists (MEN / WOMEN / KIDS in the design)
const HERO_CATEGORY_LIMIT = 4;

// Home hero: the store's top categories, search and the "New collection"
// title, beside the newest products. Holds the page's one H1.
const EditorialHero = async ({
  categories,
  products,
}: {
  categories: StoreCategory[];
  products: HeroProduct[];
}) => {
  const t = await getTranslations('home.hero');
  const year = new Date().getFullYear();

  const intro = (
    <div className='flex flex-col gap-8 md:gap-10'>
      <div className='flex flex-col gap-6'>
        {categories.length > 0 && (
          <nav aria-label={t('categories')}>
            <ul className='flex flex-col gap-0.5'>
              {categories.slice(0, HERO_CATEGORY_LIMIT).map((category) => (
                <li key={category.id}>
                  <Link
                    href={categoryPath(category.slug)}
                    className='text-base uppercase leading-snug tracking-[0.08em] text-brand-ink transition-opacity [font-stretch:112%] hover:opacity-60'
                  >
                    {category.name}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        )}
        <Search className='max-w-[367px]' />
      </div>
      <div className='flex flex-col gap-3 md:pt-6 lg:pt-14'>
        <h1 className='display-title text-[40px] text-[#262626] sm:text-5xl md:text-[34px] lg:text-[42px] xl:text-[46px]'>
          {t.rich('title', { br: () => <br /> })}
        </h1>
        <p className='text-lg leading-snug tracking-[0.08em] text-brand-ink [font-stretch:112%]'>
          {t.rich('season', { year, br: () => <br /> })}
        </p>
      </div>
    </div>
  );

  return <HeroShowcase intro={intro} products={products} />;
};

export default EditorialHero;
