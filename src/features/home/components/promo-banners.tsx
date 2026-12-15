import { useTranslations } from 'next-intl';
import FeaturedBannerCard from '@/features/banners/components/featured-banner-card';
import { FeaturedBannerView } from '@/features/banners/types';

// Shown until an admin makes a featured banner live (/admin/banners/featured)
const defaultBanners = (
  t: ReturnType<typeof useTranslations<'home'>>
): FeaturedBannerView[] => [
  {
    id: 'default-joy',
    title: t('promo.joyTitle'),
    description: null,
    image: '/images/home/banner-joy.jpg',
    layout: 'CLOUD',
    buttonLabel: null,
    link: '/search',
  },
  {
    id: 'default-eco',
    title: t('promo.ecoTitle'),
    description: t('promo.ecoText'),
    image: '/images/home/banner-eco.jpg',
    layout: 'TEXT_RIGHT',
    buttonLabel: t('shopNow'),
    link: '/search',
  },
];

const PromoBanners = ({ banners }: { banners: FeaturedBannerView[] }) => {
  const t = useTranslations('home');
  const shown = banners.length > 0 ? banners : defaultBanners(t);

  return (
    <section className='wrapper grid grid-cols-1 gap-5 !pb-0 !pt-14 md:!pt-20 lg:grid-cols-2'>
      {shown.map((banner) => (
        <FeaturedBannerCard key={banner.id} banner={banner} />
      ))}
    </section>
  );
};

export default PromoBanners;
