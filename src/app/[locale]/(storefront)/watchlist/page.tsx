import { getTranslations } from 'next-intl/server';
import PageBanner from '@/components/shared/page-banner';
import { getHeaderBag } from '@/components/layout/header-bag';
import { getMyWatchlist } from '@/features/watchlist/queries';
import WatchlistTable from '@/features/watchlist/components/watchlist-table';
import { Product } from '@/features/products/types';
import { requireUser } from '@/lib/auth/guards';
import { noIndex } from '@/lib/metadata';

export async function generateMetadata() {
  const t = await getTranslations('watchlist');
  return { title: t('metaTitle'), robots: noIndex };
}

const WatchlistPage = async () => {
  const { userId } = await requireUser();
  const t = await getTranslations();

  const [products, bag] = await Promise.all([
    getMyWatchlist(userId),
    // Shared with the header (cached per request)
    getHeaderBag(),
  ]);

  return (
    <>
      <PageBanner
        title={t('watchlist.title')}
        crumbs={[
          { label: t('common.home'), href: '/' },
          { label: t('watchlist.title') },
        ]}
      />
      <div className='wrapper flex flex-col gap-8 !pb-20 !pt-8 max-md:!pb-28 md:!pt-14'>
        <WatchlistTable products={products as Product[]} bag={bag} />
      </div>
    </>
  );
};

export default WatchlistPage;
