import ProductForm from '@/features/products/components/product-form';
import { getProductById, getStockMovements } from '@/features/products/queries';
import StockHistory from '@/features/products/components/admin/stock-history';
import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { requireAdmin } from '@/lib/auth/guards';
import { getCategoryOptions } from '@/features/categories/queries';
import { getAgeRangeOptions } from '@/features/age-ranges/queries';

export const metadata: Metadata = {
  title: 'Update Product',
};

const AdminProductUpdatePage = async (props: {
  params: Promise<{
    id: string;
  }>;
}) => {
  await requireAdmin();

  const { id } = await props.params;

  const [product, movements, categories, ageRanges] = await Promise.all([
    getProductById(id),
    getStockMovements(id),
    getCategoryOptions(),
    getAgeRangeOptions(),
  ]);

  if (!product) return notFound();

  return (
    <div className='space-y-8 max-w-5xl mx-auto'>
      <h1 className='h2-bold'>Update Product</h1>

      <ProductForm
        type='Update'
        product={product}
        productId={product.id}
        categories={categories}
        ageRanges={ageRanges}
      />

      <StockHistory movements={movements} />
    </div>
  );
};

export default AdminProductUpdatePage;
