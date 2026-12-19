'use client';

import { useMemo, useState } from 'react';
import { useTranslations } from 'next-intl';
import { ChevronDown } from 'lucide-react';
import { Link } from '@/i18n/navigation';
import ProductCard from '@/features/products/components/product-card';
import { Product } from '@/features/products/types';
import { Bag } from '@/features/bag/types';
import { categoryPath } from '@/lib/sitemap';
import { siteConfig } from '@/config/site';
import { cn } from '@/lib/utils';

type Sort = 'none' | 'priceAsc' | 'priceDesc';

// How many cards the section shows before "More" (two rows of three)
const SHOWN = 6;

// "Collections" from the design: the store's picks (featured first, then
// the best rated) with category tabs and a price sort, three to a row.
// "More" opens the full listing for the chosen category.
const CollectionsShowcase = ({
  products,
  categories,
  bag,
}: {
  products: Product[];
  categories: { id: string; name: string; slug: string }[];
  bag?: Bag;
}) => {
  const t = useTranslations('home.collections');
  const [category, setCategory] = useState<string | null>(null);
  const [sort, setSort] = useState<Sort>('none');
  const year = new Date().getFullYear() % 100;

  // Only tabs that have something to show
  const tabs = useMemo(
    () => categories.filter((c) => products.some((p) => p.categoryId === c.id)),
    [categories, products]
  );

  const shown = useMemo(() => {
    const list = category
      ? products.filter((p) => p.categoryId === category)
      : products;
    const sorted =
      sort === 'none'
        ? list
        : [...list].sort((a, b) =>
            sort === 'priceAsc'
              ? Number(a.price) - Number(b.price)
              : Number(b.price) - Number(a.price)
          );
    return sorted.slice(0, SHOWN);
  }, [products, category, sort]);

  if (products.length === 0) return null;

  const active = tabs.find((c) => c.id === category);
  const moreHref = active ? categoryPath(active.slug) : '/search';

  const tabClass = (selected: boolean) =>
    cn(
      'whitespace-nowrap py-1 text-base tracking-[0.04em] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
      selected ? 'text-brand-ink' : 'text-brand-gray hover:text-brand-ink'
    );
  const sortClass = (selected: boolean) =>
    cn(
      'text-right text-sm tracking-[0.02em] transition-colors',
      selected
        ? 'text-brand-ink underline underline-offset-4'
        : 'text-brand-gray hover:text-brand-ink'
    );

  return (
    <section className='wrapper flex flex-col gap-8 !pb-0 !pt-20 md:gap-10 md:!pt-32'>
      <h2 className='display-title text-[34px] md:text-5xl'>
        {t.rich('title', {
          name: siteConfig.name,
          years: `${String(year - 1).padStart(2, '0')}-${String(year).padStart(2, '0')}`,
          br: () => <br />,
        })}
      </h2>

      <div className='flex flex-col gap-5 border-b border-brand-line pb-3 md:flex-row md:items-end md:justify-between'>
        <div
          role='tablist'
          aria-label={t('tabs')}
          className='-mx-1 flex items-center gap-8 overflow-x-auto px-1 [scrollbar-width:none] md:gap-10 [&::-webkit-scrollbar]:hidden'
        >
          <button
            type='button'
            role='tab'
            aria-selected={category === null}
            onClick={() => setCategory(null)}
            className={tabClass(category === null)}
          >
            {category === null ? `(${t('all')})` : t('all')}
          </button>
          {tabs.map((c) => (
            <button
              key={c.id}
              type='button'
              role='tab'
              aria-selected={category === c.id}
              onClick={() => setCategory(c.id)}
              className={tabClass(category === c.id)}
            >
              {category === c.id ? `(${c.name})` : c.name}
            </button>
          ))}
        </div>
        <div className='flex items-start gap-10 md:gap-24'>
          <Link
            href={moreHref}
            className='text-sm tracking-[0.02em] text-brand-ink hover:underline hover:underline-offset-4'
          >
            {t('filters')}
          </Link>
          <div className='flex flex-col items-end gap-0.5'>
            <span className='text-sm tracking-[0.02em] text-brand-ink'>
              {t('sort')}
            </span>
            <button
              type='button'
              aria-pressed={sort === 'priceAsc'}
              onClick={() => setSort(sort === 'priceAsc' ? 'none' : 'priceAsc')}
              className={sortClass(sort === 'priceAsc')}
            >
              {t('priceLow')}
            </button>
            <button
              type='button'
              aria-pressed={sort === 'priceDesc'}
              onClick={() =>
                setSort(sort === 'priceDesc' ? 'none' : 'priceDesc')
              }
              className={sortClass(sort === 'priceDesc')}
            >
              {t('priceHigh')}
            </button>
          </div>
        </div>
      </div>

      <div
        role='tabpanel'
        className='grid grid-cols-2 gap-x-3 gap-y-8 md:grid-cols-3 md:gap-x-10 md:gap-y-12'
      >
        {shown.map((product) => (
          <ProductCard
            key={product.id}
            product={product}
            bag={bag}
            withAddToBag
            sizes='(min-width: 1280px) 370px, (min-width: 768px) 30vw, 46vw'
          />
        ))}
      </div>

      <Link
        href={moreHref}
        className='group mx-auto flex flex-col items-center gap-0.5 text-lg tracking-[0.04em] text-brand-gray transition-colors hover:text-brand-ink'
      >
        {t('more')}
        <ChevronDown
          className='size-5 text-brand-ink transition-transform group-hover:translate-y-0.5'
          strokeWidth={1.5}
          aria-hidden='true'
        />
      </Link>
    </section>
  );
};

export default CollectionsShowcase;
