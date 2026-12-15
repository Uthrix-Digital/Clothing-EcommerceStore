import { getTranslations } from 'next-intl/server';
import type { Metadata } from 'next';
import { siteConfig } from '@/config/site';
import {
  getAllProducts,
  getFeaturedProducts,
} from '@/features/products/queries';
import { getStoreCategories } from '@/features/categories/queries';
import { getStoreAgeRanges } from '@/features/age-ranges/queries';
import { Product } from '@/features/products/types';
import { HOME_NEW_ARRIVALS_LIMIT } from '@/features/products/constants';
import { getHeaderBag } from '@/components/layout/header-bag';
import { convertToPlainObject } from '@/lib/utils';
import Hero from '@/features/home/components/hero';
import HeroCarousel from '@/features/banners/components/hero-carousel';
import {
  getActiveFeaturedBanners,
  getActiveGalleryPhotos,
  getActiveHeroSlides,
} from '@/features/banners/queries';
import CategoryCollection from '@/features/home/components/category-collection';
import ShopByAge from '@/features/home/components/shop-by-age';
import TopPicks from '@/features/home/components/top-picks';
import PromoBanners from '@/features/home/components/promo-banners';
import SectionHeading from '@/features/home/components/section-heading';
import ProductGrid from '@/features/home/components/product-grid';
import Testimonials from '@/features/home/components/testimonials';
import { getFeaturedReviews } from '@/features/reviews/queries';
import PhotoGallery from '@/features/home/components/photo-gallery';
import FeatureBoxes from '@/features/home/components/feature-boxes';
import Newsletter from '@/features/home/components/newsletter';
import OfferBanner from '@/features/home/components/offer-banner';
import LatestArticles from '@/features/blog/components/latest-articles';
import AboutStore from '@/features/home/components/about-store';
import { getLatestPosts } from '@/features/blog/queries';
import { pageAlternates } from '@/i18n/metadata';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('home');
  return {
    // 50-60 characters, with what the store sells and where. The description
    // is the site default (meta.siteDescription).
    title: { absolute: t('metaTitle', { name: siteConfig.name }) },
    alternates: await pageAlternates('/'),
  };
}

const Homepage = async () => {
  const t = await getTranslations('home');
  const [
    slides,
    promoBanners,
    galleryPhotos,
    categories,
    ageRanges,
    featured,
    newest,
    topRated,
    reviews,
    posts,
    bag,
  ] = await Promise.all([
    getActiveHeroSlides(),
    getActiveFeaturedBanners(),
    getActiveGalleryPhotos(),
    getStoreCategories(),
    getStoreAgeRanges(),
    getFeaturedProducts(),
    getAllProducts({
      query: 'all',
      page: 1,
      limit: HOME_NEW_ARRIVALS_LIMIT,
      sort: 'newest',
    }),
    getAllProducts({ query: 'all', page: 1, limit: 24, sort: 'rating' }),
    getFeaturedReviews(),
    getLatestPosts(),
    // Shared with the header (cached per request)
    getHeaderBag(),
  ]);

  const newArrivals = convertToPlainObject(newest.data) as Product[];
  const ratedProducts = convertToPlainObject(topRated.data) as Product[];
  // "Customer Loves": the most-reviewed of the top-rated products
  const popular = structuredClone(ratedProducts)
    .sort((a, b) => b.numReviews - a.numReviews)
    .slice(0, 5);

  return (
    <>
      {slides.length > 0 ? <HeroCarousel slides={slides} /> : <Hero />}
      <FeatureBoxes />
      <CategoryCollection categories={categories} />
      <TopPicks
        bag={bag}
        tabs={[
          { label: t('topPicks.featured'), products: featured as Product[] },
          {
            label: t('topPicks.bestRated'),
            products: ratedProducts.slice(0, 10),
          },
          { label: t('topPicks.newArrivals'), products: newArrivals },
        ]}
      />
      <PromoBanners banners={promoBanners} />
      <ShopByAge ageRanges={ageRanges} />
      <section className='wrapper flex flex-col gap-8 !pb-0 !pt-16 md:gap-10 md:!pt-24'>
        <SectionHeading
          align='left'
          title={t('popular.title')}
          subtitle={t('popular.subtitle')}
          action={{ label: t('viewAll'), href: '/search?sort=rating' }}
        />
        <ProductGrid products={popular} bag={bag} />
      </section>
      <OfferBanner />
      <Testimonials reviews={reviews} />
      <PhotoGallery photos={galleryPhotos} />
      <LatestArticles posts={posts} />
      <Newsletter />
      <AboutStore />
    </>
  );
};

export default Homepage;
