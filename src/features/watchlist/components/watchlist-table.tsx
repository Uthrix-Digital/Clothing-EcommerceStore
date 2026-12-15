'use client';

import { useTranslations } from 'next-intl';
import Image from 'next/image';
import { Link } from '@/i18n/navigation';
import { Heart, X } from 'lucide-react';
import { Product } from '@/features/products/types';
import { Bag } from '@/features/bag/types';
import AddToBag from '@/features/bag/components/add-to-bag';
import { useWatchlist } from '@/features/watchlist/components/watchlist-provider';
import { cn, formatCurrency } from '@/lib/utils';
import { requiresOptions } from '@/features/products/options';

// The /watchlist list, laid out like the bag: each saved product with its
// price, stock and an Add to bag button. A removed row disappears at once.
const WatchlistTable = ({
  products,
  bag,
}: {
  products: Product[];
  bag?: Bag;
}) => {
  const t = useTranslations('watchlist');
  const watchlist = useWatchlist();
  const items = products.filter(
    (product) => watchlist?.isWatched(product.id) ?? true
  );

  if (items.length === 0) {
    return (
      <div className='flex flex-col items-center gap-4 rounded-2xl border border-dashed border-brand-line bg-muted/50 px-6 py-16 text-center'>
        <Heart className='size-12 text-brand-rose' strokeWidth={1.25} />
        <p className='text-2xl font-bold text-brand-navy'>
          {t('empty')}
        </p>
        <p className='text-brand-gray'>
          {t('emptyHint')}
        </p>
        <Link href='/search' className='btn-pill'>
          {t('startShopping')}
        </Link>
      </div>
    );
  }

  return (
    <div className='flex flex-col gap-4'>
      <div className='hidden grid-cols-[minmax(0,1fr)_140px_120px_200px_80px] items-center rounded-full border border-brand-line px-5 py-3 text-sm font-bold text-brand-navy lg:grid'>
        <span>{t('columns.product')}</span>
        <span>{t('columns.price')}</span>
        <span>{t('columns.stock')}</span>
        <span>{t('columns.bag')}</span>
        <span className='text-center'>{t('columns.remove')}</span>
      </div>
      <ul className='flex flex-col gap-3 lg:gap-4'>
        {items.map((product) => {
          const inStock = product.stock > 0;
          return (
            <li
              key={product.id}
              className='grid grid-cols-[80px_minmax(0,1fr)_auto] items-center gap-x-4 gap-y-2 rounded-2xl border border-brand-line bg-white p-3 lg:grid-cols-[minmax(0,1fr)_140px_120px_200px_80px] lg:gap-x-0 lg:px-5 lg:py-4'
            >
              <Link
                href={`/product/${product.slug}`}
                className='group row-span-4 flex items-center gap-4 lg:row-span-1 lg:pr-6'
              >
                <div className='relative size-20 shrink-0 overflow-hidden rounded-xl bg-muted lg:size-[84px]'>
                  <Image
                    src={product.images[0]}
                    alt={product.name}
                    fill
                    sizes='84px'
                    className='object-cover'
                  />
                </div>
                <span className='hidden font-bold leading-snug text-brand-navy transition-colors group-hover:text-brand-teal lg:block'>
                  {product.name}
                </span>
              </Link>
              {/* Mobile name */}
              <Link
                href={`/product/${product.slug}`}
                className='line-clamp-2 font-bold leading-tight text-brand-navy lg:hidden'
              >
                {product.name}
              </Link>
              {/* Remove: top right on phones, last column from lg */}
              <div className='col-start-3 row-start-1 flex justify-center lg:order-last lg:col-start-auto lg:row-start-auto'>
                <button
                  type='button'
                  onClick={() => watchlist?.toggle(product.id)}
                  aria-label={t('removeItem', { name: product.name })}
                  className='flex size-9 items-center justify-center rounded-full text-brand-gray transition-colors hover:bg-brand-rose/10 hover:text-brand-rose'
                >
                  <X className='size-5' strokeWidth={2} />
                </button>
              </div>
              <p className='col-start-2 font-bold text-brand-teal lg:col-start-auto'>
                {formatCurrency(product.price)}
              </p>
              <p
                className={cn(
                  'col-start-2 w-fit rounded-full px-2.5 py-1 text-xs font-bold lg:col-start-auto',
                  inStock
                    ? 'bg-brand-mint text-brand-green'
                    : 'bg-brand-rose/10 text-brand-rose'
                )}
              >
                {inStock ? t('inStock') : t('soldOut')}
              </p>
              <div className='col-span-2 col-start-2 lg:col-span-1 lg:col-start-auto lg:pr-6'>
                {inStock && (
                  <AddToBag
                    bag={bag}
                    optionsHref={
                      requiresOptions(product)
                        ? `/product/${product.slug}`
                        : undefined
                    }
                    item={{
                      productId: product.id,
                      name: product.name,
                      slug: product.slug,
                      price: product.price,
                      qty: 1,
                      image: product.images[0],
                    }}
                  />
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
};

export default WatchlistTable;
