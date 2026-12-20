import type { Metadata } from 'next';
import { siteConfig } from '@/config/site';
import {
  getAllProducts,
  getFeaturedProducts,
} from '@/features/products/queries';
import { getStoreCategories } from '@/features/categories/queries';
import { Product } from '@/features/products/types';
import { HOME_NEW_ARRIVALS_LIMIT } from '@/features/products/constants';
import { getHeaderBag } from '@/components/layout/header-bag';
import { convertToPlainObject } from '@/lib/utils';
import EditorialHero from '@/features/home/components/editorial-hero';
import HeroCarousel from '@/features/banners/components/hero-carousel';
import {
  getActiveFeaturedBanners,
  getActiveGalleryPhotos,
  getActiveHeroSlides,
} from '@/features/banners/queries';
import NewThisWeek from '@/features/home/components/new-this-week';
import CollectionsShowcase from '@/features/home/components/collections-showcase';
import HangingRail from '@/features/home/components/hanging-rail/hanging-rail';
import { getBestSellersRail } from '@/features/best-sellers/queries';
import PromoBanners from '@/features/home/components/promo-banners';
import Testimonials from '@/features/home/components/testimonials';
import { getFeaturedReviews } from '@/features/reviews/queries';
import PhotoGallery from '@/features/home/components/photo-gallery';
import FeatureBoxes from '@/features/home/components/feature-boxes';
import Newsletter from '@/features/home/components/newsletter';
import LatestArticles from '@/features/blog/components/latest-articles';
import AboutStore from '@/features/home/components/about-store';
import { getLatestPosts } from '@/features/blog/queries';
import { pageAlternates } from '@/lib/metadata';

export async function generateMetadata(): Promise<Metadata> {
  return {
    // 50-60 characters, with what the store sells and where. The description
    // is the site default (meta.siteDescription).
    title: {
      absolute: `${siteConfig.name} | Branded Clothing Online in Sri Lanka`,
    },
    alternates: pageAlternates('/'),
  };
}

// Home page, following the Figma design: the "New collection" hero with
// the newest products, "New this week", the collections with category tabs,
// "The best sellers" hanging rail, then the store's own content (campaign
// slides, promo banners, "Our approach" photos, reviews, articles,
// newsletter and the about/FAQ block that search engines read).
const Homepage = async () => {
  const [
    slides,
    promoBanners,
    galleryPhotos,
    categories,
    featured,
    newest,
    topRated,
    reviews,
    posts,
    bestSellers,
    bag,
  ] = await Promise.all([
    getActiveHeroSlides(),
    getActiveFeaturedBanners(),
    getActiveGalleryPhotos(),
    getStoreCategories(),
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
    getBestSellersRail(),
    // Shared with the header (cached per request)
    getHeaderBag(),
  ]);

  const newArrivals = convertToPlainObject(newest.data) as Product[];
  const ratedProducts = convertToPlainObject(topRated.data) as Product[];

  // "Collections": featured first, then the best rated, each product once
  const seen = new Set<string>();
  const collection = [...(featured as Product[]), ...ratedProducts].filter(
    (product) => !seen.has(product.id) && !!seen.add(product.id)
  );

  return (
    <>
      <EditorialHero
        categories={categories}
        products={newArrivals.map((product) => ({
          id: product.id,
          slug: product.slug,
          name: product.name,
          brand: product.brand,
          price: product.price,
          image: product.images[0],
        }))}
      />
      <NewThisWeek products={newArrivals} bag={bag} />
      <CollectionsShowcase
        products={collection}
        categories={categories.map(({ id, name, slug }) => ({
          id,
          name,
          slug,
        }))}
        bag={bag}
      />
      {bestSellers && (
        <HangingRail
          products={bestSellers.products}
          title={bestSellers.title}
          autoplayMs={bestSellers.autoplayMs}
          bag={bag}
        />
      )}
      {slides.length > 0 && <HeroCarousel slides={slides} />}
      <PromoBanners banners={promoBanners} />
      <PhotoGallery
        photos={galleryPhotos}
        fallback={newArrivals.slice(0, 4).map((product) => ({
          id: product.id,
          image: product.images[1] ?? product.images[0],
          alt: product.name,
          link: `/product/${product.slug}`,
        }))}
      />
      <Testimonials reviews={reviews} />
      <FeatureBoxes />
      <LatestArticles posts={posts} />
      <Newsletter />
      <AboutStore />
    </>
  );
};

export default Homepage;
