import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { requireAdmin } from '@/lib/auth/guards';
import { getAgeRangeById } from '@/features/age-ranges/queries';
import AgeRangeForm from '@/features/age-ranges/components/admin/age-range-form';

export const metadata: Metadata = {
  title: 'Edit Age Range',
};

const EditAgeRangePage = async (props: { params: Promise<{ id: string }> }) => {
  await requireAdmin();

  const { id } = await props.params;
  const ageRange = await getAgeRangeById(id);
  if (!ageRange) return notFound();

  return (
    <div className='mx-auto max-w-5xl space-y-8'>
      <h1 className='h2-bold'>Edit age range</h1>
      <AgeRangeForm ageRange={ageRange} />
    </div>
  );
};

export default EditAgeRangePage;
