import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import Image from 'next/image';
import { Product } from '@/features/products/types';
import { Bag } from '@/features/bag/types';
import AddToBag from '@/features/bag/components/add-to-bag';
import WatchlistButton from '@/features/watchlist/components/watchlist-button';
import Rating from '@/features/products/components/rating';
import { cn, formatCurrency } from '@/lib/utils';
import { productOptions, requiresOptions } from '@/features/products/options';

// Listing card from the Figma design: the photo in a thin frame on a pale
// backdrop, a small square "+" (Add to bag) at the bottom of the photo, then
// the brand with the first colour swatch, and the name with the price.
// Pass `withAddToBag` (and the visitor's bag) for the "+" button; products
// that need a size or colour link to the product page instead.
const ProductCard = ({
  product,
  withAddToBag = false,
  bag,
  sizes = '(min-width: 1280px) 300px, (min-width: 640px) 30vw, 45vw',
  priority = false,
}: {
  product: Product;
  withAddToBag?: boolean;
  bag?: Bag;
  sizes?: string;
  priority?: boolean;
}) => {
  const t = useTranslations('product');
  const inStock = product.stock > 0;
  const href = `/product/${product.slug}`;
  const rating = Number(product.rating);
  const hasAction = withAddToBag && inStock;
  const { colors } = productOptions(product);

  return (
    <div className='group @container relative flex w-full flex-col gap-3'>
      <div className='relative overflow-hidden border border-brand-line bg-brand-photo'>
        <Link
          href={href}
          tabIndex={-1}
          aria-hidden='true'
          className='relative block aspect-[4/5]'
        >
          <Image
            src={product.images[0]}
            alt={product.name}
            fill
            sizes={sizes}
            {...(priority && { loading: 'eager' as const })}
            className={cn(
              'object-cover transition-transform duration-700 ease-out motion-safe:group-hover:scale-[1.03]',
              !inStock && 'opacity-70 grayscale'
            )}
          />
        </Link>
        {(!inStock || product.isFeatured) && (
          <span
            className={cn(
              'pointer-events-none absolute left-2 top-2 px-2 py-1 text-[10px] font-medium uppercase leading-none tracking-[0.1em]',
              inStock ? 'bg-white/90 text-brand-ink' : 'bg-brand-ink text-white'
            )}
          >
            {inStock ? t('topPick') : t('soldOut')}
          </span>
        )}
        <WatchlistButton
          productId={product.id}
          productName={product.name}
          className='absolute right-2 top-2 size-8'
        />
        {hasAction && (
          <div className='absolute inset-x-0 bottom-0 flex justify-center pb-0'>
            <AddToBag
              bag={bag}
              size='icon'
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

      <div className='flex flex-col gap-1'>
        <div className='flex min-w-0 items-center gap-2 text-xs text-brand-gray'>
          <span className='truncate'>{product.brand}</span>
          {colors.length > 0 && (
            <span className='flex shrink-0 items-center gap-1'>
              <span
                aria-hidden='true'
                className='size-3 border border-brand-ink/20'
                style={{ backgroundColor: colors[0].hex }}
              />
              {colors.length > 1 && (
                <span className='text-[10px]'>
                  {t('moreColors', { count: colors.length - 1 })}
                </span>
              )}
            </span>
          )}
        </div>
        <div className='flex flex-col gap-0.5 @[15rem]:flex-row @[15rem]:items-start @[15rem]:justify-between @[15rem]:gap-3'>
          <Link
            href={href}
            className='min-w-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring'
          >
            <h3 className='line-clamp-1 text-sm font-medium leading-snug text-brand-ink underline-offset-4 group-hover:underline sm:text-[15px]'>
              {product.name}
            </h3>
          </Link>
          <p
            className={cn(
              'shrink-0 text-sm leading-snug sm:text-[15px]',
              inStock ? 'text-brand-ink' : 'text-brand-gray'
            )}
          >
            {formatCurrency(product.price)}
          </p>
        </div>
        {product.numReviews > 0 && rating > 0 && (
          <Rating
            value={rating}
            size={12}
            caption={`(${product.numReviews})`}
          />
        )}
      </div>
    </div>
  );
};

export default ProductCard;
