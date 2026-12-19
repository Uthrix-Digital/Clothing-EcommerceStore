import FeaturedBannerCard from '@/features/banners/components/featured-banner-card';
import { FeaturedBannerView } from '@/features/banners/types';

// The admin's featured promo banners (/admin/banners/featured), two to a
// row. Nothing shows until one is live.
const PromoBanners = ({ banners }: { banners: FeaturedBannerView[] }) => {
  if (banners.length === 0) return null;

  return (
    <section className='wrapper grid grid-cols-1 gap-6 !pb-0 !pt-20 md:!pt-32 lg:grid-cols-2'>
      {banners.map((banner) => (
        <FeaturedBannerCard key={banner.id} banner={banner} />
      ))}
    </section>
  );
};

export default PromoBanners;
