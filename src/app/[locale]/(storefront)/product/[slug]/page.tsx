import { localePath } from '@/i18n/locales';
import { usePaymentMethodLabel } from '@/features/checkout/use-payment-method-label';
import { getLocale, getTranslations } from 'next-intl/server';
import type { Metadata } from 'next';
import { Link } from '@/i18n/navigation';
import { categoryPath } from '@/lib/sitemap';
import { ageRangeName } from '@/features/age-ranges/format';
import { notFound } from 'next/navigation';
import { Banknote } from 'lucide-react';
import { getAllProducts, getProductBySlug } from '@/features/products/queries';
import WatchlistButton from '@/features/watchlist/components/watchlist-button';
import ProductTabs from '@/features/products/components/product-tabs';
import ProductDescription from '@/features/products/components/product-description';
import ProductCard from '@/features/products/components/product-card';
import Rating from '@/features/products/components/rating';
import {
  ProductAddToBag,
  ProductGallery,
  ProductOptionPicker,
  ProductSelection,
} from '@/features/products/components/product-purchase';
import { productOptions } from '@/features/products/options';
import { getMyBag } from '@/features/bag/queries';
import ReviewList from '@/features/reviews/components/review-list';
import Breadcrumbs from '@/components/shared/breadcrumbs';
import MobileActionBar from '@/components/mobile/mobile-action-bar';
import { Product } from '@/features/products/types';
import { getSession } from '@/lib/auth/guards';
import { getAvailablePaymentMethods } from '@/features/checkout/queries';
import { siteConfig } from '@/config/site';
import { currencyConfig } from '@/config/currency';
import { localeOpenGraph, pageAlternates } from '@/i18n/metadata';
import TrackEvent from '@/features/analytics/components/track-event';
import JsonLd from '@/components/shared/json-ld';
import ProductShare from '@/features/products/components/product-share';
import { absoluteUrl, toMetaDescription } from '@/lib/metadata';
import { SHARE_IMAGE_SIZE, shareImageUrl } from '@/lib/storage';
import { productJsonLd } from '@/lib/structured-data';
import { convertToPlainObject, formatCurrency, formatId } from '@/lib/utils';

export async function generateMetadata(props: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await props.params;
  const product = await getProductBySlug(slug);
  const t = await getTranslations('product');
  if (!product) return { title: t('notFound') };

  const path = `/product/${product.slug}`;
  // Short product texts make thin search snippets: add what the store
  // offers so the description reaches a useful length (cut at 160).
  const description = toMetaDescription(
    product.description.trim().length >= 120
      ? product.description
      : `${product.description.trim().replace(/([^.!?])$/, '$1.')} ${t('metaSuffix', { product: product.name, name: siteConfig.name })}`
  );

  return {
    title: product.name,
    description,
    alternates: await pageAlternates(path),
    openGraph: {
      ...(await localeOpenGraph()),
      // The page's own language, so a shared /si link stays Sinhala
      url: localePath(await getLocale(), path),
      title: product.name,
      description,
      // Relative paths resolve against metadataBase. The first photo goes
      // out as a light 1200×630 JPEG (WhatsApp skips large images); the
      // rest as stored, for networks that offer a choice.
      images: product.images.slice(0, 4).map((src, i) => {
        const share = i === 0 ? shareImageUrl(src) : src;
        return share === src
          ? { url: src, alt: product.name }
          : {
              url: share,
              ...SHARE_IMAGE_SIZE,
              type: 'image/jpeg',
              alt: product.name,
            };
      }),
    },
  };
}

// The payment methods on offer, in the shopper's language
const PaymentMethodPills = ({ methods }: { methods: string[] }) => {
  const methodLabel = usePaymentMethodLabel();
  return (
    <ul className='flex flex-wrap gap-2'>
      {methods.map((m) => (
        <li
          key={m}
          className='flex items-center gap-1.5 bg-brand-teal-soft px-3 py-1.5 text-xs font-bold text-brand-navy'
        >
          <Banknote className='size-4 text-brand-teal' />
          {methodLabel(m)}
        </li>
      ))}
    </ul>
  );
};

const ProductDetailsPage = async (props: {
  params: Promise<{ slug: string }>;
}) => {
  const { slug } = await props.params;

  const product = await getProductBySlug(slug);
  if (!product) notFound();

  const session = await getSession();
  const userId = session?.user?.id;
  const t = await getTranslations();
  const locale = await getLocale();

  const [bag, related, paymentMethods] = await Promise.all([
    getMyBag(),
    getAllProducts({
      query: 'all',
      category: product.category.slug,
      page: 1,
      limit: 6,
    }),
    getAvailablePaymentMethods(),
  ]);

  const relatedProducts = (convertToPlainObject(related.data) as Product[])
    .filter((p) => p.id !== product.id)
    .slice(0, 5);

  const inStock = product.stock > 0;
  // Colours, sizes and size chart, as far as the admin switched them on
  const options = productOptions(product);
  const bagItem = {
    productId: product.id,
    name: product.name,
    slug: product.slug,
    price: product.price,
    qty: 1,
    image: product.images![0],
  };
  const pageUrl = absoluteUrl(localePath(locale, `/product/${product.slug}`));
  return (
    <>
      {/* Product tags the Meta Pixel reads from the page (catalog matching
          for ads). Next's openGraph has no product type, so they are written
          here. They stream in the body (head is already sent), which the
          pixel doesn't mind; link previews only need the og:* tags above. */}
      <meta property='product:price:amount' content={product.price} />
      <meta property='product:price:currency' content={currencyConfig.code} />
      <meta
        property='product:availability'
        content={inStock ? 'in stock' : 'out of stock'}
      />
      <meta property='product:retailer_item_id' content={product.id} />
      <JsonLd
        data={productJsonLd(
          { ...product, category: product.category.name },
          locale
        )}
      />
      <TrackEvent
        event={{
          name: 'view_item',
          value: Number(product.price),
          items: [
            {
              id: product.id,
              name: product.name,
              category: product.category.name,
              price: Number(product.price),
              quantity: 1,
            },
          ],
        }}
      />
      {/* Just the trail: the product name below is the page's h1 */}
      <Breadcrumbs
        items={[
          { label: t('common.home'), href: '/' },
          { label: t('product.shop'), href: '/search' },
          {
            label: product.category.name,
            href: categoryPath(product.category.slug),
          },
          { label: product.name },
        ]}
        className='!pt-2'
      />

      <ProductSelection options={options}>
        <div className='wrapper flex flex-col gap-16 !pb-20 !pt-8 max-md:!pb-28 md:gap-20 md:!pt-14'>
          <section className='grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:gap-16 xl:px-16'>
            {/* Gallery */}
            <ProductGallery
              images={product.images}
              videos={product.videos}
              name={product.name}
            />

            {/* Details: the bordered buy card from the design (name, price,
                text, colour, size, Add), then share and the details */}
            <div className='flex flex-col gap-8 lg:pt-0'>
              <div className='relative flex flex-col gap-7 border border-brand-line px-5 py-8 md:px-10 md:py-10'>
                <div className='absolute right-0 top-0'>
                  <WatchlistButton
                    productId={product.id}
                    productName={product.name}
                    className='size-9 bg-white/80'
                  />
                </div>
                <div className='flex flex-col gap-3 pr-8'>
                  <h1 className='text-lg font-medium uppercase leading-snug tracking-[0.04em] text-brand-ink [font-stretch:112%] md:text-xl'>
                    {product.name}
                  </h1>
                  <p className='text-lg text-brand-ink'>
                    {formatCurrency(product.price)}
                  </p>
                  {product.numReviews > 0 && (
                    <a
                      href='#reviews'
                      className='flex w-fit items-center gap-2'
                    >
                      <Rating value={Number(product.rating)} size={14} />
                      <span className='text-xs text-brand-body underline-offset-4 hover:underline'>
                        {t('product.reviewCount', {
                          count: product.numReviews,
                        })}
                      </span>
                    </a>
                  )}
                </div>
                <p className='line-clamp-6 whitespace-pre-line text-sm leading-relaxed tracking-[0.02em] text-brand-ink'>
                  {product.description}
                </p>

                <ProductOptionPicker />

                {inStock ? (
                  // Phones use the buy bar at the bottom instead
                  <div className='hidden w-full md:block'>
                    <ProductAddToBag bag={bag} item={bagItem} />
                  </div>
                ) : (
                  <span className='w-full bg-brand-ink py-3 text-center text-xs uppercase tracking-[0.1em] text-white'>
                    {t('product.outOfStock')}
                  </span>
                )}
              </div>

              <ProductShare
                productId={product.id}
                url={pageUrl}
                title={product.name}
                text={t('product.shareText', {
                  product: product.name,
                  price: formatCurrency(product.price),
                  name: siteConfig.name,
                })}
                image={
                  product.images[0] ? absoluteUrl(product.images[0]) : undefined
                }
              />

              <div className='flex flex-col gap-4 border-t border-brand-line pt-6'>
                <h2 className='sr-only'>{t('product.details')}</h2>
                <dl className='grid grid-cols-1 gap-x-6 gap-y-3 text-sm text-brand-body sm:grid-cols-2'>
                  <div>
                    <dt className='inline text-brand-ink'>
                      {t('product.brand')}{' '}
                    </dt>
                    <dd className='inline'>{product.brand}</dd>
                  </div>
                  <div>
                    <dt className='inline text-brand-ink'>
                      {t('product.category')}{' '}
                    </dt>
                    <dd className='inline'>
                      <Link
                        href={categoryPath(product.category.slug)}
                        className='hover:opacity-70'
                      >
                        {product.category.name}
                      </Link>
                      {product.subcategory && (
                        <>
                          {' › '}
                          <Link
                            href={categoryPath(
                              product.category.slug,
                              product.subcategory.slug
                            )}
                            className='hover:opacity-70'
                          >
                            {product.subcategory.name}
                          </Link>
                        </>
                      )}
                    </dd>
                  </div>
                  {product.ageRanges.length > 0 && (
                    <div>
                      <dt className='inline text-brand-ink'>
                        {t('product.ages')}{' '}
                      </dt>
                      <dd className='inline'>
                        {product.ageRanges.map((range, i) => (
                          <span key={range.slug}>
                            {i > 0 && ', '}
                            <Link
                              href={`/search?age=${encodeURIComponent(range.slug)}`}
                              className='hover:opacity-70'
                            >
                              {ageRangeName(range)}
                            </Link>
                          </span>
                        ))}
                      </dd>
                    </div>
                  )}
                  <div>
                    <dt className='inline text-brand-ink'>
                      {t('product.availability')}{' '}
                    </dt>
                    <dd
                      className={
                        inStock
                          ? 'inline text-brand-green'
                          : 'inline text-brand-red'
                      }
                    >
                      {inStock ? t('product.inStock') : t('product.outOfStock')}
                    </dd>
                  </div>
                  <div>
                    <dt className='inline text-brand-ink'>
                      {t('product.code')}{' '}
                    </dt>
                    <dd className='inline uppercase'>{formatId(product.id)}</dd>
                  </div>
                </dl>
              </div>

              <div className='relative border border-brand-line px-5 pb-5 pt-6'>
                <h2 className='absolute -top-2.5 left-4 bg-[#F1F1EF] px-2 text-xs uppercase leading-5 tracking-[0.1em] text-brand-ink'>
                  {t('product.safeCheckout')}
                </h2>
                <PaymentMethodPills methods={paymentMethods} />
              </div>
            </div>
          </section>

          <ProductTabs
            description={
              <ProductDescription
                description={product.description}
                fullDescription={product.fullDescription}
              />
            }
            reviewCount={product.numReviews}
            reviews={
              <ReviewList
                userId={userId || ''}
                productId={product.id}
                productSlug={product.slug}
              />
            }
          />

          {relatedProducts.length > 0 && (
            <section className='flex flex-col gap-8 md:gap-10'>
              <h2 className='section-title'>{t('product.related')}</h2>
              <div className='product-showcase'>
                {relatedProducts.map((p) => (
                  <ProductCard key={p.id} product={p} bag={bag} withAddToBag />
                ))}
              </div>
            </section>
          )}
        </div>

        {/* Phones: price and Add to bag always in reach */}
        <MobileActionBar className='flex items-center justify-between gap-4'>
          <div className='flex min-w-0 flex-col'>
            <span className='truncate text-xs text-brand-gray'>
              {product.name}
            </span>
            <span className='text-base text-brand-ink'>
              {formatCurrency(product.price)}
            </span>
          </div>
          {inStock ? (
            <div className='shrink-0'>
              <ProductAddToBag bag={bag} item={bagItem} size='lg' />
            </div>
          ) : (
            <span className='shrink-0 bg-brand-ink px-4 py-2 text-xs uppercase tracking-[0.1em] text-white'>
              {t('product.outOfStock')}
            </span>
          )}
        </MobileActionBar>
      </ProductSelection>
    </>
  );
};

export default ProductDetailsPage;
