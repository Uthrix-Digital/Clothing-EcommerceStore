import Link from 'next/link';
import { LayoutGridIcon, ListIcon, X } from 'lucide-react';
import ProductCard from '@/features/products/components/product-card';
import SidebarCard from '@/features/products/components/shop/sidebar-card';
import FilterLink from '@/features/products/components/shop/filter-link';
import MobileFilters from '@/features/products/components/shop/mobile-filters';
import PriceFilter from '@/features/products/components/shop/price-filter';
import SortSelect from '@/features/products/components/shop/sort-select';
import PopularProducts from '@/features/products/components/shop/popular-products';
import ProductListItem from '@/features/products/components/shop/product-list-item';
import { Crumb } from '@/components/shared/breadcrumbs';
import PageBanner from '@/components/shared/page-banner';
import Search from '@/components/layout/header/search';
import Pagination from '@/components/shared/pagination';
import { getAllProducts } from '@/features/products/queries';
import {
  findCategoryByParam,
  findSubcategory,
  getStoreCategories,
} from '@/features/categories/queries';
import { getStoreAgeRanges } from '@/features/age-ranges/queries';
import { ageRangeName } from '@/features/age-ranges/format';
import { permanentRedirect } from 'next/navigation';
import { getMyBag } from '@/features/bag/queries';
import { Product } from '@/features/products/types';
import { convertToPlainObject, cn, formatCurrency } from '@/lib/utils';
import type { Metadata } from 'next';
import { siteConfig } from '@/config/site';
import { NEW_ARRIVALS_CATEGORY } from '@/features/products/constants';
import { noIndex, noIndexFollow } from '@/lib/metadata';
import { pageAlternates } from '@/lib/metadata';
import { categoryPath } from '@/lib/sitemap';
import { PAGE_SIZE } from '@/config/pagination';
import { itemListJsonLd } from '@/lib/structured-data';
import JsonLd from '@/components/shared/json-ld';
import TrackEvent from '@/features/analytics/components/track-event';

// Which views of this page may rank:
// - /search (all products), /search?category=<slug> (a listed category) and
//   /search?category=<slug>&sub=<slug> (a listed subcategory), first page,
//   are the shop's listing pages: indexable, with that clean URL as
//   canonical whatever sort or view is chosen.
// - Page 2+ of those: not indexed, but followed to reach the products.
// - An age filter: not indexed, but followed (it overlaps the categories).
// - A text query or price filter: never indexed (endless near-duplicates).
export async function generateMetadata(props: {
  searchParams: Promise<{
    q?: string;
    category?: string;
    sub?: string;
    age?: string;
    price?: string;
    page?: string;
  }>;
}): Promise<Metadata> {
  const {
    q = 'all',
    category = 'all',
    sub = 'all',
    age = 'all',
    price = 'all',
    page = '1',
  } = await props.searchParams;

  const isQuerySet = q !== 'all' && q.trim() !== '';
  const isCategorySet = category !== 'all' && category.trim() !== '';
  const isAgeSet = age !== 'all' && age.trim() !== '';
  const isPriceSet = price !== 'all' && price.trim() !== '';
  const isFirstPage = Number(page) <= 1;
  const store = { name: siteConfig.name, tagline: 'Wear it your way.' };

  if (isQuerySet || isPriceSet) {
    return {
      title: [
        'Search',
        isQuerySet && `“${q}”`,
        isCategorySet && `in ${category}`,
        isPriceSet && `(price ${price})`,
      ]
        .filter(Boolean)
        .join(' '),
      robots: noIndex,
    };
  }

  // Changes with every new product and overlaps the other listings
  if (category === NEW_ARRIVALS_CATEGORY) {
    return {
      title: 'New Arrivals',
      description: `The newest styles at ${(store).name}. ${(store).tagline}`,
      robots: noIndexFollow,
    };
  }

  if (isAgeSet) {
    const ranges = await getStoreAgeRanges();
    const known = ranges.find((r) => r.slug === age);
    const ages = known ? ageRangeName(known) : age;
    return {
      title: `Kids clothing for ages ${ages}`,
      description: `Shop kids clothing for ages ${({ ages, ...store }).ages} at ${({ ages, ...store }).name}. ${({ ages, ...store }).tagline} Island-wide delivery across Sri Lanka.`,
      robots: known ? noIndexFollow : noIndex,
    };
  }

  if (isCategorySet) {
    const categories = await getStoreCategories();
    const known = categories.find((c) => c.slug === category);
    const name = known?.name ?? category;
    const isSubSet = sub !== 'all' && sub.trim() !== '';
    if (isSubSet) {
      const knownSub = known?.subcategories.find((x) => x.slug === sub);
      const subName = knownSub?.name ?? sub;
      return {
        title: `${subName} | ${name}`,
        description: `Shop ${({
                  sub: subName,
                  category: name,
                  ...store,
                }).sub} (${({
                  sub: subName,
                  category: name,
                  ...store,
                }).category}) at ${({
                  sub: subName,
                  category: name,
                  ...store,
                }).name}. ${({
                  sub: subName,
                  category: name,
                  ...store,
                }).tagline} Island-wide delivery across Sri Lanka, cash on delivery or bank transfer.`,
        alternates: pageAlternates(
          categoryPath(known?.slug ?? category, knownSub?.slug ?? sub)
        ),
        ...listingRobots(known && knownSub ? isFirstPage : null),
      };
    }
    return {
      title: `${name} clothing online in Sri Lanka`,
      description: `Shop ${({ category: name, ...store }).category} at ${({ category: name, ...store }).name}. ${({ category: name, ...store }).tagline} Island-wide delivery across Sri Lanka, cash on delivery or bank transfer.`,
      alternates: pageAlternates(categoryPath(known?.slug ?? category)),
      ...listingRobots(known ? isFirstPage : null),
    };
  }

  return {
    title: 'Shop all branded clothing online in Sri Lanka',
    description: `Browse every style for men, women and kids at ${(store).name}. ${(store).tagline} Island-wide delivery across Sri Lanka, cash on delivery or bank transfer.`,
    alternates: pageAlternates('/search'),
    ...listingRobots(isFirstPage),
  };
}

// An indexable page must leave `robots` out entirely: `robots: undefined`
// would replace the root layout's noindex on preview deploys.
// null = not a real listing (unknown category).
function listingRobots(firstPage: boolean | null): Pick<Metadata, 'robots'> {
  if (firstPage === null) return { robots: noIndex };
  return firstPage ? {} : { robots: noIndexFollow };
}

const getBagSafe = async () => {
  try {
    return await getMyBag();
  } catch {
    return undefined; // no bag cookie yet
  }
};

const SearchPage = async (props: {
  searchParams: Promise<{
    q?: string;
    category?: string;
    sub?: string;
    age?: string;
    price?: string;
    sort?: string;
    page?: string;
    view?: string;
  }>;
}) => {
  const {
    q = 'all',
    category = 'all',
    sub = 'all',
    age = 'all',
    price = 'all',
    sort = 'newest',
    page = '1',
    view = 'grid',
  } = await props.searchParams;
  const isList = view === 'list';
  const newArrivalsLabel = 'New Arrivals';

  // A filter URL: the current filters with some changed. Category,
  // subcategory, age and price combine; defaults are left out of the URL.
  const getFilterUrl = ({
    c,
    sb,
    a,
    p,
    s,
    pg,
    v,
    query,
  }: {
    c?: string;
    sb?: string;
    a?: string;
    p?: string;
    s?: string;
    pg?: string;
    v?: string;
    query?: string;
  }) => {
    const params = { q, category, sub, age, price, sort, page, view };

    if (c) {
      params.category = c;
      // A subcategory belongs to one category
      params.sub = 'all';
    }
    if (sb) params.sub = sb;
    if (a) params.age = a;
    if (p) params.price = p;
    if (s) params.sort = s;
    if (pg) params.page = pg;
    if (v) params.view = v;
    if (query) params.q = query;
    // Changing a filter starts again from the first page
    if (c || sb || a || p || query) params.page = '1';

    const defaults: Record<string, string> = {
      q: 'all',
      category: 'all',
      sub: 'all',
      age: 'all',
      price: 'all',
      sort: 'newest',
      page: '1',
      view: 'grid',
    };
    const search = new URLSearchParams(
      Object.entries(params).filter(
        ([key, value]) => value !== '' && value !== defaults[key]
      )
    ).toString();
    return search ? `/search?${search}` : '/search';
  };

  const hasCategory = category !== 'all' && category !== '';
  const isNewArrivals = category === NEW_ARRIVALS_CATEGORY;
  const hasAge = age !== 'all' && age !== '';

  // Links from before categories had slugs used the name
  // (?category=Felt%20Toys): send them to the slug URL for good.
  const current =
    hasCategory && !isNewArrivals ? await findCategoryByParam(category) : null;
  if (current && current.slug !== category) {
    permanentRedirect(getFilterUrl({ c: current.slug, sb: sub }));
  }

  // The subcategory only counts inside a real category
  const hasSub = Boolean(current) && sub !== 'all' && sub !== '';
  const currentSub =
    current && hasSub ? await findSubcategory(current.id, sub) : null;

  const [products, categories, ageRanges, popular, bag] = await Promise.all([
    getAllProducts({
      query: q,
      category,
      subcategory: hasSub ? sub : undefined,
      age,
      price,
      sort,
      page: Number(page),
    }),
    getStoreCategories(),
    getStoreAgeRanges(),
    getAllProducts({ query: 'all', page: 1, limit: 3, sort: 'rating' }),
    getBagSafe(),
  ]);
  const currentAge = hasAge ? ageRanges.find((r) => r.slug === age) : undefined;
  const ageLabel = currentAge ? ageRangeName(currentAge) : age;

  const items = convertToPlainObject(products.data) as Product[];
  const popularItems = convertToPlainObject(popular.data) as Product[];

  const hasQuery = q !== 'all' && q !== '';
  const categoryLabel = isNewArrivals
    ? newArrivalsLabel
    : (current?.name ?? category);
  const subLabel = currentSub?.name ?? sub;
  const title = hasQuery
    ? `Results for “${q}”`
    : hasSub
      ? subLabel
      : hasCategory
        ? categoryLabel
        : hasAge
          ? `Ages ${ageLabel}`
          : 'All products';

  const crumbs: Crumb[] = [
    { label: 'Home', href: '/' },
    { label: 'Products', href: '/search' },
  ];
  if (hasSub && current) {
    crumbs.push({ label: categoryLabel, href: categoryPath(current.slug) });
    crumbs.push({ label: subLabel });
  } else if (hasCategory) {
    crumbs.push({ label: categoryLabel });
  }

  // Active filter chips (each removes its own filter)
  const chips = [
    hasQuery && {
      label: `Search: ${q}`,
      href: getFilterUrl({ query: 'all' }),
    },
    hasCategory && { label: categoryLabel, href: getFilterUrl({ c: 'all' }) },
    hasSub && { label: subLabel, href: getFilterUrl({ sb: 'all' }) },
    hasAge && {
      label: `Ages ${ageLabel}`,
      href: getFilterUrl({ a: 'all' }),
    },
    price !== 'all' && {
      label: price
        .split('-')
        .map((v) => formatCurrency(Number(v), { cents: false }))
        .join(' – '),
      href: getFilterUrl({ p: 'all' }),
    },
  ].filter(Boolean) as { label: string; href: string }[];

  const firstIndex = (Number(page) - 1) * PAGE_SIZE + 1;

  // Quick links above the products: new in, best sellers, then every
  // category and subcategory
  const shortcuts: { label: string; href: string; active: boolean }[] = [
    {
      label: newArrivalsLabel,
      href: getFilterUrl({ c: NEW_ARRIVALS_CATEGORY }),
      active: isNewArrivals,
    },
    {
      label: 'Best sellers',
      href: getFilterUrl({ s: 'rating' }),
      active: sort === 'rating',
    },
    ...categories.flatMap((x) => [
      {
        label: x.name,
        href: getFilterUrl({ c: x.slug }),
        active: category === x.slug && !hasSub,
      },
      ...x.subcategories.map((y) => ({
        label: y.name,
        href: getFilterUrl({ c: x.slug, sb: y.slug }),
        active: category === x.slug && hasSub && sub === y.slug,
      })),
    ]),
  ];

  // Shown in the sidebar from md up, and in the Filters sheet on phones
  const filters = (
    <>
      <SidebarCard title='Product categories'>
        <ul className='flex flex-col gap-3.5'>
          <li>
            <FilterLink
              href={getFilterUrl({ c: NEW_ARRIVALS_CATEGORY })}
              label={newArrivalsLabel}
              active={isNewArrivals}
            />
          </li>
          <li>
            <FilterLink
              href={getFilterUrl({ c: 'all' })}
              label='All products'
              active={!hasCategory}
            />
          </li>
          {categories.map((x) => (
            <li key={x.id} className='flex flex-col gap-3'>
              <FilterLink
                href={getFilterUrl({ c: x.slug })}
                label={x.name}
                active={category === x.slug}
              />
              {x.subcategories.length > 0 && (
                <ul
                  aria-label={`${x.name} subcategories`}
                  className='ml-[8px] flex flex-col gap-2.5 border-l border-brand-line pl-4'
                >
                  {x.subcategories.map((y) => (
                    <li key={y.id}>
                      <FilterLink
                        nested
                        href={getFilterUrl({ c: x.slug, sb: y.slug })}
                        label={y.name}
                        active={category === x.slug && hasSub && sub === y.slug}
                      />
                    </li>
                  ))}
                </ul>
              )}
            </li>
          ))}
        </ul>
      </SidebarCard>

      {ageRanges.length > 0 && (
        <SidebarCard title='Shop by age'>
          <ul className='flex flex-col gap-3.5'>
            <li>
              <FilterLink
                href={getFilterUrl({ a: 'all' })}
                label='All ages'
                active={!hasAge}
              />
            </li>
            {ageRanges.map((range) => (
              <li key={range.id}>
                <FilterLink
                  href={getFilterUrl({ a: range.slug })}
                  label={ageRangeName(range)}
                  active={age === range.slug}
                />
              </li>
            ))}
          </ul>
        </SidebarCard>
      )}

      <SidebarCard title='Filter by price'>
        <PriceFilter key={price} />
      </SidebarCard>
    </>
  );

  return (
    <>
      {hasQuery && (
        <TrackEvent
          // Query only, so paging through results doesn't count as a search
          event={{ name: 'search', term: q }}
        />
      )}
      {/* The products on an indexable listing page (see generateMetadata) */}
      {!hasQuery &&
        !isNewArrivals &&
        !hasAge &&
        price === 'all' &&
        Number(page) <= 1 && (
          <JsonLd data={itemListJsonLd(title, items)} />
        )}
      <PageBanner title={title} crumbs={crumbs} />
      <div className='wrapper flex flex-col gap-10 !pb-20 !pt-0 max-md:gap-6 lg:flex-row lg:gap-10 xl:gap-10'>
        {/* Sidebar */}
        <aside className='hidden w-full shrink-0 flex-col gap-6 md:flex lg:w-[265px]'>
          <p className='text-lg font-bold uppercase tracking-[0.08em] text-brand-ink [font-stretch:112%]'>
            Filters
          </p>
          {filters}

          {popularItems.length > 0 && (
            <div className='hidden lg:block'>
              <SidebarCard title='Popular products'>
                <PopularProducts products={popularItems} />
              </SidebarCard>
            </div>
          )}
        </aside>

        {/* Products */}
        <section className='flex min-w-0 flex-1 flex-col gap-6 max-md:gap-5'>
          {/* Search and quick links (new in, best sellers, the categories),
              as in the design */}
          <div className='flex flex-col gap-4 xl:flex-row xl:items-start xl:gap-10'>
            <Search
              defaultValue={hasQuery ? q : undefined}
              className='xl:w-[367px] xl:shrink-0'
            />
            <nav
              aria-label='Product categories'
              className='-mx-5 overflow-x-auto px-5 [scrollbar-width:none] md:mx-0 md:px-0 [&::-webkit-scrollbar]:hidden'
            >
              <ul className='grid w-max grid-flow-col grid-rows-2 gap-x-3.5 gap-y-1.5'>
                {shortcuts.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      aria-current={link.active ? 'page' : undefined}
                      className='chip h-[26px] w-[100px] truncate px-2 text-[11px] text-brand-body'
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </div>

          {/* Toolbar: result count, filters (phones), sort and view */}
          <div className='flex items-center justify-between gap-3 border-b border-brand-line pb-2'>
            <p className='hidden truncate text-sm tracking-[0.04em] text-brand-body sm:block'>
              {items.length > 0
                ? `Showing ${firstIndex}–${(firstIndex + items.length - 1)} results`
                : 'No results'}
            </p>
            <div className='flex shrink-0 items-center gap-1.5 max-sm:w-full max-sm:justify-between sm:gap-3'>
              <MobileFilters activeCount={chips.length}>
                {filters}
              </MobileFilters>
              <SortSelect sort={sort} />
              <div className='hidden items-center gap-1 sm:flex'>
                <Link
                  href={getFilterUrl({ v: 'grid' })}
                  aria-label='Grid view'
                  aria-current={!isList ? 'true' : undefined}
                  className={cn(
                    'flex size-9 items-center justify-center transition-colors',
                    !isList
                      ? 'bg-brand-ink text-white'
                      : 'text-brand-ink hover:bg-brand-ink/10'
                  )}
                >
                  <LayoutGridIcon className='size-4' />
                </Link>
                <Link
                  href={getFilterUrl({ v: 'list' })}
                  aria-label='List view'
                  aria-current={isList ? 'true' : undefined}
                  className={cn(
                    'flex size-9 items-center justify-center transition-colors',
                    isList
                      ? 'bg-brand-ink text-white'
                      : 'text-brand-ink hover:bg-brand-ink/10'
                  )}
                >
                  <ListIcon className='size-4' />
                </Link>
              </div>
            </div>
          </div>

          {chips.length > 0 && (
            <div className='flex flex-wrap items-center gap-2'>
              {chips.map((chip) => (
                <Link
                  key={chip.label}
                  href={chip.href}
                  className='flex items-center gap-1.5 border border-brand-ink/30 px-3 py-1.5 text-xs uppercase tracking-[0.06em] text-brand-ink transition-colors hover:bg-brand-ink hover:text-white'
                >
                  {chip.label}
                  <X className='size-3.5' aria-label='Remove filter' />
                </Link>
              ))}
              <Link
                href='/search'
                className='px-2 text-xs uppercase tracking-[0.06em] text-brand-ink underline underline-offset-4 hover:opacity-70'
              >
                Clear all
              </Link>
            </div>
          )}

          {items.length === 0 ? (
            <div className='flex flex-col items-center gap-4 border border-dashed border-brand-ink/25 px-6 py-16 text-center'>
              <p className='display-title text-2xl'>No products found</p>
              <p className='text-brand-gray'>Try another category or age, or widen the price range.</p>
              <Link href='/search' className='btn-pill'>
                Show all products
              </Link>
            </div>
          ) : isList ? (
            <div className='flex flex-col gap-3 sm:gap-4'>
              {items.map((product) => (
                <ProductListItem key={product.id} product={product} bag={bag} />
              ))}
            </div>
          ) : (
            <div className='grid grid-cols-2 gap-x-3 gap-y-8 sm:grid-cols-3 sm:gap-x-5 xl:gap-x-10 xl:gap-y-12'>
              {items.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  bag={bag}
                  withAddToBag
                  sizes='(min-width: 1280px) 270px, (min-width: 640px) 25vw, 46vw'
                />
              ))}
            </div>
          )}

          {products.totalPages > 1 && (
            <div className='flex justify-center pt-5'>
              <Pagination page={page} totalPages={products.totalPages} />
            </div>
          )}
        </section>
      </div>
    </>
  );
};

export default SearchPage;
