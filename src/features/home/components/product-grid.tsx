import { useTranslations } from 'next-intl';
import ProductCard from '@/features/products/components/product-card';
import { Product } from '@/features/products/types';
import { Bag } from '@/features/bag/types';

// Home page cards carry an Add to bag button (in-stock products only).
// Up to 5 per row; only whole rows show (see product-showcase).
const ProductGrid = ({ products, bag }: { products: Product[]; bag?: Bag }) => {
  const t = useTranslations('home');
  if (products.length === 0) {
    return (
      <p className='py-10 text-center text-brand-gray'>
        {t('emptyGrid')}
      </p>
    );
  }

  return (
    <div className='product-showcase'>
      {products.map((product) => (
        <ProductCard
          key={product.id}
          product={product}
          bag={bag}
          withAddToBag
        />
      ))}
    </div>
  );
};

export default ProductGrid;
