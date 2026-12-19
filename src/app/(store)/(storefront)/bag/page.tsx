import BagTable from '@/features/bag/components/bag-table';
import { getMyBag } from '@/features/bag/queries';
import PageBanner from '@/components/shared/page-banner';
import { noIndex } from '@/lib/metadata';

export async function generateMetadata() {
  return { title: 'Shopping bag', robots: noIndex };
}

const BagPage = async () => {
  const bag = await getMyBag();
  return (
    <>
      <PageBanner
        title='Your bag'
        crumbs={[
          { label: 'Home', href: '/' },
          { label: 'Your shopping bag' },
        ]}
      />
      <div className='wrapper flex flex-col gap-8 !pb-20 !pt-8 max-md:!pb-28 md:!pt-14'>
        <BagTable bag={bag} />
      </div>
    </>
  );
};

export default BagPage;
