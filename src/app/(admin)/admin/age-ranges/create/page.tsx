import { Metadata } from 'next';
import { requireAdmin } from '@/lib/auth/guards';
import AgeRangeForm from '@/features/age-ranges/components/admin/age-range-form';

export const metadata: Metadata = {
  title: 'Add Age Range',
};

const CreateAgeRangePage = async () => {
  await requireAdmin();

  return (
    <div className='mx-auto max-w-5xl space-y-8'>
      <h1 className='h2-bold'>Add age range</h1>
      <AgeRangeForm />
    </div>
  );
};

export default CreateAgeRangePage;
