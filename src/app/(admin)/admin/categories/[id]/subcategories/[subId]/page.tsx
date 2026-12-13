import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { requireAdmin } from '@/lib/auth/guards';
import {
  getCategoryById,
  getSubcategoryById,
} from '@/features/categories/queries';
import SubcategoryForm from '@/features/categories/components/admin/subcategory-form';

export const metadata: Metadata = {
  title: 'Edit Subcategory',
};

const EditSubcategoryPage = async (props: {
  params: Promise<{ id: string; subId: string }>;
}) => {
  await requireAdmin();

  const { id, subId } = await props.params;
  const [category, subcategory] = await Promise.all([
    getCategoryById(id),
    getSubcategoryById(subId),
  ]);
  if (!category || !subcategory || subcategory.categoryId !== category.id) {
    return notFound();
  }

  return (
    <div className='mx-auto max-w-5xl space-y-8'>
      <h1 className='h2-bold'>Edit subcategory in {category.name}</h1>
      <SubcategoryForm category={category} subcategory={subcategory} />
    </div>
  );
};

export default EditSubcategoryPage;
