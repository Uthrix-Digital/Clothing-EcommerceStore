import { getTranslations } from 'next-intl/server';
import BagTable from '@/features/bag/components/bag-table';
import { getMyBagForDisplay } from '@/features/bag/queries';
import PageBanner from '@/components/shared/page-banner';
import { noIndex } from '@/lib/metadata';

export async function generateMetadata() {
  const t = await getTranslations('bag');
  return { title: t('metaTitle'), robots: noIndex };
}

const BagPage = async () => {
  const bag = await getMyBagForDisplay();
  const t = await getTranslations();

  return (
    <>
      <PageBanner
        title={t('bag.title')}
        crumbs={[
          { label: t('common.home'), href: '/' },
          { label: t('bag.crumb') },
        ]}
      />
      <div className='wrapper flex flex-col gap-8 !pb-20 !pt-8 max-md:!pb-28 md:!pt-14'>
        <BagTable bag={bag} />
      </div>
    </>
  );
};

export default BagPage;
