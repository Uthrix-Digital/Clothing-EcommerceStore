import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import Image from 'next/image';
import { Product } from '@/features/products/types';
import { Bag } from '@/features/bag/types';
import AddToBag from '@/features/bag/components/add-to-bag';
import WatchlistButton from '@/features/watchlist/components/watchlist-button';
import Rating from '@/features/products/components/rating';
import { cn, formatCurrency } from '@/lib/utils';
import { requiresOptions } from '@/features/products/options';

// Compact listing card. At rest: photo, heart, name, price and stars (only
// once the product has reviews). Pass `withAddToBag` (and the visitor's bag)
// for the Add to bag button:
// - with a mouse it stays hidden; on hover or keyboard focus the details
//   slide up over the photo as a tinted panel with the button under them,
//   all inside the card, which keeps its size (nothing overlaps the grid);
// - on touch screens (no hover) it sits in the card, always in reach.
// Products that need a size or colour get "Select options" (product page).
const ProductCard = ({
  product,
  withAddToBag = false,
  bag,
}: {
  product: Product;
  withAddToBag?: boolean;
  bag?: Bag;
}) => {
  const t = useTranslations('product');
  const inStock = product.stock > 0;
  const href = `/product/${product.slug}`;
  const rating = Number(product.rating);
  const hasAction = withAddToBag && inStock;

  return (
    // overflow-hidden keeps the hover panel inside the card's border
    <div className='group relative flex w-full flex-col overflow-hidden rounded-2xl border border-brand-line bg-white transition-[border-color,box-shadow] duration-300 hover:border-brand-teal/25 hover:shadow-[0_18px_40px_-14px_rgba(17,55,66,0.28)] has-[:focus-visible]:border-brand-teal/25'>
      <div className='relative p-1.5 sm:p-2'>
        <Link
          href={href}
          tabIndex={-1}
          aria-hidden='true'
          className='relative block aspect-square overflow-hidden rounded-xl bg-muted'
        >
          <Image
            src={product.images[0]}
            alt={product.name}
            fill
            sizes='(min-width: 1280px) 230px, (min-width: 640px) 30vw, 45vw'
            className='object-cover transition-transform duration-500 motion-safe:group-hover:scale-105'
          />
        </Link>
        {(!inStock || product.isFeatured) && (
          <span
            className={cn(
              'pointer-events-none absolute left-3 top-3 rounded-full px-2 py-1 text-[10px] font-bold uppercase leading-none tracking-wide sm:left-4 sm:top-4 sm:text-[11px]',
              // Both pairs pass WCAG AA contrast at this small size
              inStock
                ? 'bg-brand-orange text-brand-navy'
                : 'bg-brand-navy text-white'
            )}
          >
            {inStock ? t('topPick') : t('soldOut')}
          </span>
        )}
        <WatchlistButton
          productId={product.id}
          productName={product.name}
          className='absolute right-3 top-3 size-8 shadow-soft sm:right-4 sm:top-4'
        />
      </div>

      {/* With a mouse, on hover or keyboard focus, the details slide up
          over the bottom of the photo as a tinted panel, making room for
          Add to bag underneath. The card keeps its size. */}
      <div
        className={cn(
          'relative z-10 flex flex-1 flex-col gap-1 bg-white px-2.5 pb-2.5 pt-1 sm:px-3 sm:pb-3',
          hasAction &&
            'can-hover:transition-[transform,background-color,border-radius,padding] can-hover:duration-300 can-hover:ease-out can-hover:group-hover:-translate-y-12 can-hover:group-hover:rounded-t-2xl can-hover:group-hover:bg-brand-teal-soft can-hover:group-hover:pt-2.5 can-hover:group-has-[:focus-visible]:-translate-y-12 can-hover:group-has-[:focus-visible]:rounded-t-2xl can-hover:group-has-[:focus-visible]:bg-brand-teal-soft can-hover:group-has-[:focus-visible]:pt-2.5'
        )}
      >
        <Link
          href={href}
          className='rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring'
        >
          <h3 className='line-clamp-1 text-sm font-bold leading-snug text-brand-navy transition-colors group-hover:text-brand-teal sm:text-[15px]'>
            {product.name}
          </h3>
        </Link>
        <p
          className={cn(
            'text-sm font-bold leading-snug sm:text-[15px]',
            inStock ? 'text-brand-teal' : 'text-brand-gray'
          )}
        >
          {formatCurrency(product.price)}
        </p>
        {product.numReviews > 0 && rating > 0 && (
          <Rating
            value={rating}
            size={13}
            caption={`(${product.numReviews})`}
          />
        )}

        {hasAction && (
          <div
            className={cn(
              // Touch: in the card, under the details
              'mt-auto pt-1.5',
              // Mouse: hidden under the details; shows in the room they
              // leave at the bottom of the card when they slide up
              'can-hover:invisible can-hover:absolute can-hover:inset-x-0 can-hover:top-full can-hover:mt-0 can-hover:h-12 can-hover:bg-brand-teal-soft can-hover:px-2.5 can-hover:pt-0 can-hover:opacity-0 can-hover:transition-opacity can-hover:duration-300 sm:can-hover:px-3',
              'can-hover:group-hover:visible can-hover:group-hover:opacity-100',
              'can-hover:group-has-[:focus-visible]:visible can-hover:group-has-[:focus-visible]:opacity-100'
            )}
          >
            <AddToBag
              bag={bag}
              size='sm'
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
      </div>
    </div>
  );
};

export default ProductCard;
