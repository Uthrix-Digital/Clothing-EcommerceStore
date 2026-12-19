import { Metadata } from 'next';
import ProductForm from '@/features/products/components/product-form';
import { requireAdmin } from '@/lib/auth/guards';
import { getCategoryOptions } from '@/features/categories/queries';

export const metadata: Metadata = {
  title: 'Create Product',
};

const CreateProductPage = async () => {
  await requireAdmin();
  const categories = await getCategoryOptions();

  return (
    <>
      <h2 className='h2-bold'>Create Product</h2>
      <div className='my-8'>
        <ProductForm type='Create' categories={categories} />
      </div>
    </>
  );
};

export default CreateProductPage;
