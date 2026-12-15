import { useTranslations } from 'next-intl';
import Image from 'next/image';
import { Link } from '@/i18n/navigation';
import { Product } from '@/features/products/types';
import { Bag } from '@/features/bag/types';
import AddToBag from '@/features/bag/components/add-to-bag';
import WatchlistButton from '@/features/watchlist/components/watchlist-button';
import Rating from '@/features/products/components/rating';
import { cn, formatCurrency } from '@/lib/utils';
import { requiresOptions } from '@/features/products/options';

// Row used by the shop's list view: photo on the left; name, price, stars,
// a short description and the actions on the right. Phones get a smaller
// photo beside the details rather than a full-width one on top.
const ProductListItem = ({ product, bag }: { product: Product; bag?: Bag }) => {
  const t = useTranslations('product');
  const inStock = product.stock > 0;
  const href = `/product/${product.slug}`;
  const rating = Number(product.rating);

  return (
    <article className='group flex gap-3 rounded-2xl border border-brand-line bg-white p-2 transition duration-300 hover:border-transparent hover:shadow-card sm:gap-6 sm:p-3'>
      <Link
        href={href}
        tabIndex={-1}
        aria-hidden='true'
        className='relative aspect-square w-28 shrink-0 self-start overflow-hidden rounded-xl bg-muted sm:w-[200px]'
      >
        <Image
          src={product.images[0]}
          alt={product.name}
          fill
          sizes='(min-width: 640px) 200px, 112px'
          className='object-cover transition-transform duration-500 motion-safe:group-hover:scale-105'
        />
        {(!inStock || product.isFeatured) && (
          <span
            className={cn(
              'absolute left-2 top-2 rounded-full px-2 py-1 text-[10px] font-bold uppercase leading-none tracking-wide text-white sm:left-3 sm:top-3 sm:text-[11px]',
              inStock ? 'bg-brand-orange' : 'bg-brand-rose'
            )}
          >
            {inStock ? t('topPick') : t('soldOut')}
          </span>
        )}
      </Link>

      <div className='flex min-w-0 flex-1 flex-col gap-1.5 py-0.5 sm:justify-center sm:gap-2 sm:py-2 sm:pr-3'>
        <Link
          href={href}
          className='rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring'
        >
          <h3 className='line-clamp-2 text-[15px] font-bold leading-snug text-brand-navy transition-colors group-hover:text-brand-teal sm:text-lg'>
            {product.name}
          </h3>
        </Link>
        <p
          className={cn(
            'text-[15px] font-bold sm:text-base',
            inStock ? 'text-brand-teal' : 'text-brand-gray'
          )}
        >
          {formatCurrency(product.price)}
        </p>
        {product.numReviews > 0 && rating > 0 && (
          <Rating
            value={rating}
            size={14}
            caption={`(${product.numReviews})`}
          />
        )}
        <p className='hidden max-w-[620px] text-sm leading-relaxed text-brand-body sm:line-clamp-3'>
          {product.description}
        </p>
        <div className='mt-auto flex items-center gap-2 pt-1 sm:mt-1 sm:gap-3'>
          {inStock && (
            <div className='min-w-0 flex-1 sm:w-[180px] sm:flex-none'>
              <AddToBag
                bag={bag}
                size='sm'
                variant='outline'
                optionsHref={requiresOptions(product) ? href : undefined}
                item={{
                  productId: product.id,
                  name: product.name,
                  slug: product.slug,
                  price: product.price,
                  qty: 1,
                  image: product.images[0],
                }}
              />
            </div>
          )}
          <WatchlistButton
            productId={product.id}
            productName={product.name}
            className='size-9 shrink-0'
          />
        </div>
      </div>
    </article>
  );
};

export default ProductListItem;
