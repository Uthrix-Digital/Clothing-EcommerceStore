import Image from 'next/image';
import { Link } from '@/i18n/navigation';
import { Product } from '@/features/products/types';
import { formatCurrency } from '@/lib/utils';

const PopularProducts = ({ products }: { products: Product[] }) => {
  return (
    <ul className='flex flex-col gap-4'>
      {products.map((p) => (
        <li key={p.id}>
          <Link
            href={`/product/${p.slug}`}
            className='group flex items-center gap-3'
          >
            <div className='relative size-[72px] shrink-0 overflow-hidden rounded-xl bg-muted'>
              <Image
                src={p.images[0]}
                alt={p.name}
                fill
                sizes='72px'
                className='object-cover'
              />
            </div>
            <div className='flex flex-col gap-1'>
              <span className='line-clamp-2 text-[15px] font-bold leading-snug text-brand-navy transition-colors group-hover:text-brand-teal'>
                {p.name}
              </span>
              <span className='text-sm font-bold text-brand-teal'>
                {formatCurrency(p.price)}
              </span>
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
};

export default PopularProducts;
