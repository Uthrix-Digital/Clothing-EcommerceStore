import Image from 'next/image';
import Link from 'next/link';
import CheckoutCard from '@/features/checkout/components/checkout-card';
import { formatCurrency, round2 } from '@/lib/utils';
import { describeSelection } from '@/features/products/options';

type SummaryItem = {
  name: string;
  slug: string;
  image: string;
  price: string;
  qty: number;
  size?: string | null;
  color?: string | null;
};

// "Your order" panel: works for both a bag and a placed order
const OrderSummary = ({
  items,
  itemsPrice,
  shippingPrice,
  taxPrice,
  totalPrice,
  title,
  children,
}: {
  items: SummaryItem[];
  itemsPrice: string;
  shippingPrice: string;
  taxPrice: string;
  totalPrice: string;
  title?: string;
  children?: React.ReactNode;
}) => {
  return (
    <CheckoutCard
      title={title ?? 'Your order'}
      className='gap-2 lg:sticky lg:top-6'
    >
      <ul>
        {items.map((item, index) => (
          <li
            // An entered order can list a product twice (two sizes)
            key={`${item.slug}-${index}`}
            className='flex items-center gap-4 border-b border-brand-line py-4'
          >
            <Link
              href={`/product/${item.slug}`}
              className='relative h-[84px] w-[70px] shrink-0 overflow-hidden border border-brand-line bg-brand-photo'
            >
              <Image
                src={item.image}
                alt={item.name}
                fill
                sizes='70px'
                className='object-cover'
              />
            </Link>
            <div className='flex min-w-0 flex-1 flex-col gap-2 text-sm'>
              <Link
                href={`/product/${item.slug}`}
                className='font-medium leading-tight text-brand-ink underline-offset-4 hover:underline'
              >
                {item.name}
              </Link>
              {describeSelection(item) && (
                <span className='text-brand-gray'>
                  {describeSelection(item)}
                </span>
              )}
              <span className='text-brand-body'>
                {'Qty: '}
                {item.qty}
              </span>
            </div>
            <span className='text-sm text-brand-ink'>
              {formatCurrency(round2(Number(item.price) * item.qty))}
            </span>
          </li>
        ))}
      </ul>
      <dl className='flex flex-col gap-4 border-b border-brand-line px-2 py-5 text-sm text-brand-body'>
        <div className='flex justify-between'>
          <dt>Subtotal</dt>
          <dd className='font-price text-brand-ink'>
            {formatCurrency(itemsPrice)}
          </dd>
        </div>
        <div className='flex justify-between'>
          <dt>Shipping</dt>
          <dd className='font-price text-brand-ink'>
            {Number(shippingPrice) === 0
              ? 'Free'
              : formatCurrency(shippingPrice)}
          </dd>
        </div>
        {/* No tax is charged now; only older orders carry one */}
        {Number(taxPrice) > 0 && (
          <div className='flex justify-between'>
            <dt>Tax</dt>
            <dd className='font-price text-brand-ink'>
              {formatCurrency(taxPrice)}
            </dd>
          </div>
        )}
      </dl>
      <div className='flex justify-between px-2 py-3 text-lg uppercase text-brand-ink'>
        <span>Total</span>
        <span className='normal-case'>{formatCurrency(totalPrice)}</span>
      </div>
      {children && <div className='flex flex-col gap-3 pt-2'>{children}</div>}
    </CheckoutCard>
  );
};

export default OrderSummary;
