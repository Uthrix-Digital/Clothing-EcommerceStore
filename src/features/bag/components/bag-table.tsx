'use client';
import { useTranslations } from 'next-intl';
import { useRouter } from '@/i18n/navigation';
import { useToast } from '@/hooks/use-toast';
import { useTransition } from 'react';
import {
  addItemToBag,
  deleteBagLine,
  removeItemFromBag,
} from '@/features/bag/actions';
import { lineKey, toLine } from '@/features/bag/lines';
import { Loader, Minus, Plus, Trash2, X } from 'lucide-react';
import { Bag, BagItem } from '@/features/bag/types';
import { Link } from '@/i18n/navigation';
import Image from 'next/image';
import { cn, formatCurrency, round2 } from '@/lib/utils';
import { describeSelection } from '@/features/products/options';
import MobileActionBar from '@/components/mobile/mobile-action-bar';
import { track } from '@/features/analytics/track';
import { useSelectionLabels } from '@/features/bag/use-selection-labels';

// NOTE: Each button keeps its own transition so loaders show independently
// for each item in the bag
function AddButton({ item }: { item: BagItem }) {
  const t = useTranslations('bag');
  const { toast } = useToast();
  const [isPending, startTransition] = useTransition();
  return (
    <button
      disabled={isPending}
      type='button'
      aria-label={t('addOneOf', { name: item.name })}
      className='flex w-9 items-center justify-center rounded-full text-brand-navy hover:bg-brand-teal-soft disabled:opacity-60'
      onClick={() =>
        startTransition(async () => {
          const res = await addItemToBag(item);

          if (!res.success) {
            toast({
              variant: 'destructive',
              description: res.message,
            });
          }
        })
      }
    >
      {isPending ? (
        <Loader className='size-4 animate-spin' />
      ) : (
        <Plus className='size-4' />
      )}
    </button>
  );
}

function RemoveButton({ item }: { item: BagItem }) {
  const t = useTranslations('bag');
  const { toast } = useToast();
  const [isPending, startTransition] = useTransition();
  return (
    <button
      disabled={isPending}
      type='button'
      aria-label={t('removeOneOf', { name: item.name })}
      className='flex w-9 items-center justify-center rounded-full text-brand-navy hover:bg-brand-teal-soft disabled:opacity-60'
      onClick={() =>
        startTransition(async () => {
          const res = await removeItemFromBag(toLine(item));

          if (!res.success) {
            toast({
              variant: 'destructive',
              description: res.message,
            });
          }
        })
      }
    >
      {isPending ? (
        <Loader className='size-4 animate-spin' />
      ) : (
        <Minus className='size-4' />
      )}
    </button>
  );
}

// Removes the whole line (every unit, in this size and colour) at once.
// The bag drawer shows a trash icon so it isn't confused with its close X.
export function DeleteButton({
  item,
  icon = 'x',
}: {
  item: BagItem;
  icon?: 'x' | 'trash';
}) {
  const t = useTranslations('bag');
  const { toast } = useToast();
  const [isPending, startTransition] = useTransition();
  return (
    <button
      disabled={isPending}
      type='button'
      aria-label={t('removeFromBag', { name: item.name })}
      className='flex size-9 items-center justify-center rounded-full text-brand-gray transition-colors hover:bg-brand-rose/10 hover:text-brand-rose disabled:opacity-60'
      onClick={() =>
        startTransition(async () => {
          const res = await deleteBagLine(toLine(item));
          toast({
            variant: res.success ? 'default' : 'destructive',
            description: res.message,
          });
        })
      }
    >
      {isPending ? (
        <Loader className='size-5 animate-spin' />
      ) : icon === 'trash' ? (
        <Trash2 className='size-5' strokeWidth={1.5} />
      ) : (
        <X className='size-6' strokeWidth={1.5} />
      )}
    </button>
  );
}

// "Size: M · Colour: Pink" under the product name, when options were picked
export const BagItemOptions = ({
  item,
  className,
}: {
  item: BagItem;
  className?: string;
}) => {
  const labels = useSelectionLabels();
  const text = describeSelection(item, labels);
  return text ? (
    <span className={cn('block text-sm text-brand-gray', className)}>
      {text}
    </span>
  ) : null;
};

export const QuantityStepper = ({ item }: { item: BagItem }) => (
  <div className='flex h-10 w-fit items-stretch gap-0.5 rounded-full border border-brand-line bg-white p-0.5'>
    <RemoveButton item={item} />
    <span className='flex min-w-[32px] items-center justify-center text-sm font-bold text-brand-navy'>
      {item.qty}
    </span>
    <AddButton item={item} />
  </div>
);

const BagTable = ({ bag }: { bag?: Bag }) => {
  const t = useTranslations('bag');
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  if (!bag || bag.items.length === 0) {
    return (
      <div className='flex flex-col items-center gap-4 rounded-2xl border border-dashed border-brand-line bg-muted/50 px-6 py-16 text-center'>
        <p className='text-2xl font-bold text-brand-navy'>{t('empty')}</p>
        <p className='text-brand-gray'>
          {t('findSomething')}
        </p>
        <Link href='/search' className='btn-pill'>
          {t('startShopping')}
        </Link>
      </div>
    );
  }

  const itemCount = bag.items.reduce((a, c) => a + c.qty, 0);
  const checkout = () => {
    track({
      name: 'begin_checkout',
      value: Number(bag.totalPrice),
      items: bag.items.map((x) => ({
        id: x.productId,
        name: x.name,
        price: Number(x.price),
        quantity: x.qty,
        ...((x.size || x.color) && {
          variant: [x.size, x.color].filter(Boolean).join(' / '),
        }),
      })),
    });
    startTransition(() => router.push('/shipping-address'));
  };

  return (
    <div className='grid grid-cols-1 items-start gap-8 lg:grid-cols-[minmax(0,1fr)_340px]'>
      {/* Items */}
      <div className='flex flex-col gap-4'>
        <div className='hidden grid-cols-[48px_minmax(0,1fr)_110px_130px_110px] items-center rounded-full border border-brand-line px-5 py-3 text-sm font-bold text-brand-navy lg:grid'>
          <span>
            <span className='sr-only'>{t('remove')}</span>
          </span>
          <span className='pl-2'>{t('product')}</span>
          <span>{t('price')}</span>
          <span>{t('quantity')}</span>
          <span className='text-right'>{t('subtotal')}</span>
        </div>
        <ul className='flex flex-col gap-3 lg:gap-4'>
          {bag.items.map((item) => (
            <li
              key={lineKey(item)}
              className='grid grid-cols-[80px_minmax(0,1fr)_auto] items-center gap-x-4 gap-y-2 rounded-2xl border border-brand-line bg-white p-3 lg:grid-cols-[48px_minmax(0,1fr)_110px_130px_110px] lg:gap-x-0 lg:px-5 lg:py-4'
            >
              <div className='col-start-3 row-start-1 flex justify-end lg:col-auto lg:row-auto lg:justify-start'>
                <DeleteButton item={item} icon='trash' />
              </div>
              <Link
                href={`/product/${item.slug}`}
                className='group col-start-1 row-span-3 row-start-1 flex items-center gap-4 lg:col-auto lg:row-auto lg:pl-2 lg:pr-6'
              >
                <div className='relative size-20 shrink-0 overflow-hidden rounded-xl bg-muted lg:size-[84px]'>
                  <Image
                    src={item.image}
                    alt={item.name}
                    fill
                    sizes='84px'
                    className='object-cover'
                  />
                </div>
                <span className='hidden leading-snug lg:block'>
                  <span className='block font-bold text-brand-navy transition-colors group-hover:text-brand-teal'>
                    {item.name}
                  </span>
                  <BagItemOptions item={item} className='mt-1' />
                </span>
              </Link>
              {/* Mobile name */}
              <div className='col-start-2 row-start-1 lg:hidden'>
                <Link
                  href={`/product/${item.slug}`}
                  className='font-bold leading-tight text-brand-navy'
                >
                  {item.name}
                </Link>
                <BagItemOptions item={item} className='mt-0.5 text-xs' />
              </div>
              <span className='col-start-2 text-sm text-brand-body lg:col-auto lg:text-[15px]'>
                <span className='text-brand-gray lg:hidden'>
                  {t('priceLabel')}
                </span>
                {formatCurrency(item.price)}
              </span>
              <div className='col-span-2 col-start-2 flex items-center justify-between gap-3 lg:contents'>
                <div className='lg:col-auto'>
                  <QuantityStepper item={item} />
                </div>
                <span className='font-bold text-brand-teal lg:text-right'>
                  {formatCurrency(round2(Number(item.price) * item.qty))}
                </span>
              </div>
            </li>
          ))}
        </ul>
        <Link
          href='/search'
          className='mt-2 inline-flex h-11 w-fit items-center rounded-full border border-brand-line bg-white px-6 text-sm font-bold text-brand-navy transition-colors hover:border-brand-navy hover:bg-brand-navy hover:text-white'
        >
          {t('continueShopping')}
        </Link>
      </div>

      {/* Totals */}
      <section className='flex flex-col gap-5 rounded-2xl bg-muted p-6 lg:sticky lg:top-6'>
        <h2 className='relative pb-3 text-lg font-bold text-brand-navy after:absolute after:bottom-0 after:left-0 after:h-0.5 after:w-10 after:rounded-full after:bg-brand-teal'>
          {t('totals')}
        </h2>
        <dl className='flex flex-col gap-4 text-[15px] text-brand-body'>
          <div className='flex justify-between gap-4'>
            <dt>{t('subtotalItems', { count: itemCount })}</dt>
            <dd className='font-semibold text-brand-navy'>
              {formatCurrency(bag.itemsPrice)}
            </dd>
          </div>
          <div className='flex justify-between gap-4'>
            <dt>{t('shipping')}</dt>
            <dd className='font-semibold text-brand-navy'>
              {Number(bag.shippingPrice) === 0
                ? t('free')
                : formatCurrency(bag.shippingPrice)}
            </dd>
          </div>
          <div className='flex justify-between gap-4 border-t border-brand-line pt-4 text-base font-bold text-brand-navy'>
            <dt>{t('total')}</dt>
            <dd className='text-brand-teal'>
              {formatCurrency(bag.totalPrice)}
            </dd>
          </div>
        </dl>
        {/* Phones use the checkout bar at the bottom instead */}
        <button
          type='button'
          disabled={isPending}
          onClick={checkout}
          className='btn-pill hidden h-12 w-full text-base md:flex'
        >
          {isPending && <Loader className='size-5 animate-spin' />}
          {t('proceedToCheckout')}
        </button>
      </section>

      <MobileActionBar className='flex items-center justify-between gap-4'>
        <div className='flex flex-col'>
          <span className='text-xs text-brand-gray'>
            {t('totalItems', { count: itemCount })}
          </span>
          <span className='text-lg font-bold text-brand-teal'>
            {formatCurrency(bag.totalPrice)}
          </span>
        </div>
        <button
          type='button'
          disabled={isPending}
          onClick={checkout}
          className='btn-pill h-12 shrink-0 text-base'
        >
          {isPending && <Loader className='size-5 animate-spin' />}
          {t('checkout')}
        </button>
      </MobileActionBar>
    </div>
  );
};

export default BagTable;
