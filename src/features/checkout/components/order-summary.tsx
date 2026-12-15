import { useTranslations } from 'next-intl';
import Image from 'next/image';
import { Link } from '@/i18n/navigation';
import CheckoutCard from '@/features/checkout/components/checkout-card';
import { formatCurrency, round2 } from '@/lib/utils';
import { describeSelection } from '@/features/products/options';
import { useSelectionLabels } from '@/features/bag/use-selection-labels';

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
  const t = useTranslations('checkout');
  const labels = useSelectionLabels();
  return (
    <CheckoutCard
      title={title ?? t('yourOrder')}
      className='gap-2 border-transparent bg-muted lg:sticky lg:top-6'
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
              className='relative size-[70px] shrink-0 overflow-hidden rounded-xl bg-white'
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
                className='font-bold leading-tight text-brand-navy hover:text-brand-teal'
              >
                {item.name}
              </Link>
              {describeSelection(item, labels) && (
                <span className='text-brand-gray'>
                  {describeSelection(item, labels)}
                </span>
              )}
              <span className='text-brand-body'>
                {t('qty', { qty: item.qty })}
              </span>
            </div>
            <span className='text-sm font-bold text-brand-navy'>
              {formatCurrency(round2(Number(item.price) * item.qty))}
            </span>
          </li>
        ))}
      </ul>
      <dl className='flex flex-col gap-4 border-b border-brand-line px-2 py-5 text-sm text-brand-body'>
        <div className='flex justify-between'>
          <dt>{t('subtotal')}</dt>
          <dd className='font-price font-semibold'>
            {formatCurrency(itemsPrice)}
          </dd>
        </div>
        <div className='flex justify-between'>
          <dt>{t('shipping')}</dt>
          <dd className='font-price font-semibold'>
            {Number(shippingPrice) === 0
              ? t('free')
              : formatCurrency(shippingPrice)}
          </dd>
        </div>
        {/* No tax is charged now; only older orders carry one */}
        {Number(taxPrice) > 0 && (
          <div className='flex justify-between'>
            <dt>{t('tax')}</dt>
            <dd className='font-price font-semibold'>
              {formatCurrency(taxPrice)}
            </dd>
          </div>
        )}
      </dl>
      <div className='flex justify-between px-2 py-3 text-base font-bold text-brand-navy'>
        <span>{t('total')}</span>
        <span className='text-brand-teal'>{formatCurrency(totalPrice)}</span>
      </div>
      {children && <div className='flex flex-col gap-3 pt-2'>{children}</div>}
    </CheckoutCard>
  );
};

export default OrderSummary;
