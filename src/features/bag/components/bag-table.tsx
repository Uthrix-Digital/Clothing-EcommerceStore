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
      className='flex w-9 items-center justify-center text-brand-ink transition-colors hover:bg-brand-ink hover:text-white disabled:opacity-60'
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
      className='flex w-9 items-center justify-center text-brand-ink transition-colors hover:bg-brand-ink hover:text-white disabled:opacity-60'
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
      className='flex size-9 items-center justify-center text-brand-ink transition-colors hover:text-brand-rose disabled:opacity-60'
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
        <X className='size-5' strokeWidth={1.25} />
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
  <div className='flex h-10 w-fit items-stretch gap-0.5 border border-brand-line bg-white p-0.5'>
    <RemoveButton item={item} />
    <span className='flex min-w-[32px] items-center justify-center text-sm font-bold text-brand-navy'>
      {item.qty}
    </span>
    <AddButton item={item} />
  </div>
);

// The design's narrow stepper beside a bag photo: + over the quantity over −
const QuantityStepperVertical = ({ item }: { item: BagItem }) => (
  <div className='flex w-7 flex-col-reverse items-stretch border border-brand-ink/40 [&>button]:h-7 [&>button]:w-full'>
    <RemoveButton item={item} />
    <span className='flex h-7 items-center justify-center border-y border-brand-ink/40 text-xs font-medium text-brand-ink'>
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
      <div className='flex flex-col items-center gap-4 border border-dashed border-brand-ink/25 px-6 py-16 text-center'>
        <p className='text-2xl font-bold text-brand-navy'>{t('empty')}</p>
        <p className='text-brand-gray'>{t('findSomething')}</p>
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
    <div className='grid grid-cols-1 items-start gap-10 lg:grid-cols-[minmax(0,1fr)_306px] lg:gap-16 xl:gap-40'>
      {/* Items: photo cards two to a row, as in the design, with the
          picked options, the remove button and the quantity beside each */}
      <div className='flex flex-col gap-6'>
        <h2 className='flex items-center gap-3 border-b border-brand-line pb-4 text-sm uppercase tracking-[0.08em] text-brand-ink'>
          {t('metaTitle')}
          <span className='text-brand-accent'>({itemCount})</span>
        </h2>
        <ul className='grid grid-cols-1 gap-x-10 gap-y-10 sm:grid-cols-2'>
          {bag.items.map((item) => (
            <li
              key={lineKey(item)}
              className='grid grid-cols-[minmax(0,1fr)_auto] gap-x-4 gap-y-3'
            >
              <Link
                href={`/product/${item.slug}`}
                className='relative block aspect-[265/312] overflow-hidden border border-brand-line bg-brand-photo'
              >
                <Image
                  src={item.image}
                  alt={item.name}
                  fill
                  sizes='(min-width: 640px) 280px, 70vw'
                  className='object-cover'
                />
              </Link>
              <div className='flex flex-col items-center gap-5'>
                <div className='-mt-1.5'>
                  <DeleteButton item={item} />
                </div>
                <QuantityStepperVertical item={item} />
              </div>
              <div className='flex min-w-0 flex-col gap-1'>
                <div className='flex items-start justify-between gap-3'>
                  <Link
                    href={`/product/${item.slug}`}
                    className='min-w-0 text-[15px] font-medium leading-snug text-brand-ink underline-offset-4 hover:underline'
                  >
                    {item.name}
                  </Link>
                  <span className='shrink-0 text-[15px] text-brand-ink'>
                    {formatCurrency(round2(Number(item.price) * item.qty))}
                  </span>
                </div>
                <BagItemOptions item={item} className='text-xs' />
                {item.qty > 1 && (
                  <span className='text-xs text-brand-gray'>
                    {t('priceLabel')}
                    {formatCurrency(item.price)}
                  </span>
                )}
              </div>
            </li>
          ))}
        </ul>
        <div className='border-t border-brand-line pt-6'>
          <Link href='/search' className='btn-pill-light h-11 w-fit uppercase'>
            {t('continueShopping')}
          </Link>
        </div>
      </div>

      {/* Totals */}
      <section className='flex flex-col gap-6 border border-brand-line px-6 py-8 md:px-10 md:py-12 lg:sticky lg:top-6'>
        <h2 className='text-base font-medium uppercase tracking-[0.06em] text-brand-ink [font-stretch:112%]'>
          {t('totals')}
        </h2>
        <dl className='flex flex-col gap-2 text-sm text-brand-ink'>
          <div className='flex justify-between gap-4'>
            <dt>{t('subtotalItems', { count: itemCount })}</dt>
            <dd>{formatCurrency(bag.itemsPrice)}</dd>
          </div>
          <div className='flex justify-between gap-4'>
            <dt>{t('shipping')}</dt>
            <dd>
              {Number(bag.shippingPrice) === 0
                ? t('free')
                : formatCurrency(bag.shippingPrice)}
            </dd>
          </div>
          <div className='mt-4 flex justify-between gap-4 border-t border-brand-line pt-6 text-lg uppercase text-brand-ink'>
            <dt>{t('total')}</dt>
            <dd className='normal-case'>{formatCurrency(bag.totalPrice)}</dd>
          </div>
        </dl>
        {/* Phones use the checkout bar at the bottom instead */}
        <button
          type='button'
          disabled={isPending}
          onClick={checkout}
          className='btn-pill hidden h-11 w-full uppercase md:flex'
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
          <span className='text-base text-brand-ink'>
            {formatCurrency(bag.totalPrice)}
          </span>
        </div>
        <button
          type='button'
          disabled={isPending}
          onClick={checkout}
          className='btn-pill h-12 shrink-0 uppercase'
        >
          {isPending && <Loader className='size-5 animate-spin' />}
          {t('checkout')}
        </button>
      </MobileActionBar>
    </div>
  );
};

export default BagTable;
