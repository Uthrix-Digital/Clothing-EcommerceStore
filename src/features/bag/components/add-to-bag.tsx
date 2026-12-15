'use client';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { useRouter } from '@/i18n/navigation';
import {
  Plus,
  Minus,
  Loader,
  ShoppingBag,
  SlidersHorizontal,
} from 'lucide-react';
import { Bag, BagItem } from '@/features/bag/types';
import { useToast } from '@/hooks/use-toast';
import { ToastAction } from '@/components/ui/toast';
import { addItemToBag, removeItemFromBag } from '@/features/bag/actions';
import { useTransition } from 'react';
import { cn } from '@/lib/utils';
import { markInstallEngagement } from '@/features/pwa/install-store';
import { track } from '@/features/analytics/track';
import { sameLine, toLine } from '@/features/bag/lines';

// size 'lg' is the bigger touch target used in the mobile buy bar; 'sm' is
// the compact button on product cards (its stepper fills the width and skips
// the View bag link, which the toast already offers). variant 'outline' is
// the lighter button of the shop's list view.
// `item` carries the size and colour picked, if the product has options.
// `missing` ("Choose a size") means a pick is still needed: the button then
// asks for it (and calls `onMissing`) instead of adding. `optionsHref` is for
// listing cards of products with options: the button goes to the product
// page to choose them.
const AddToBag = ({
  bag,
  item,
  size = 'default',
  variant = 'solid',
  missing,
  onMissing,
  optionsHref,
}: {
  bag?: Bag;
  item: BagItem;
  size?: 'sm' | 'default' | 'lg';
  variant?: 'solid' | 'outline';
  missing?: string | null;
  onMissing?: () => void;
  optionsHref?: string;
}) => {
  const lg = size === 'lg';
  const sm = size === 'sm';
  const stepButtonClass = cn(
    'flex items-center justify-center hover:bg-brand-teal/10 disabled:opacity-60',
    lg ? 'w-12' : sm ? 'flex-1' : 'w-10'
  );
  const t = useTranslations('bag');
  const router = useRouter();
  const { toast } = useToast();

  const [isPending, startTransition] = useTransition();

  const handleAddToBag = async () => {
    if (missing) {
      toast({ variant: 'destructive', description: missing });
      onMissing?.();
      return;
    }
    startTransition(async () => {
      const res = await addItemToBag(item);

      if (!res.success) {
        toast({
          variant: 'destructive',
          description: res.message,
        });
        return;
      }

      // Handle success add to bag
      markInstallEngagement();
      track({
        name: 'add_to_cart',
        value: Number(item.price),
        items: [
          {
            id: item.productId,
            name: item.name,
            price: Number(item.price),
            quantity: 1,
            ...(variantName(item) && { variant: variantName(item) }),
          },
        ],
      });
      toast({
        description: res.message,
        action: (
          <ToastAction
            className='bg-primary text-white hover:bg-gray-800'
            altText={t('goToBag')}
            onClick={() => router.push('/bag')}
          >
            {t('goToBag')}
          </ToastAction>
        ),
      });
    });
  };

  // Handle remove from bag
  const handleRemoveFromBag = async () => {
    startTransition(async () => {
      const res = await removeItemFromBag(toLine(item));

      toast({
        variant: res.success ? 'default' : 'destructive',
        description: res.message,
      });

      return;
    });
  };

  // Check if item is in bag
  const existItem = bag && bag.items.find((x) => sameLine(x, item));

  const buttonClass = cn(
    'inline-flex w-full items-center justify-center gap-2 rounded-full px-4 font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:opacity-70',
    variant === 'outline'
      ? 'border border-brand-line bg-white text-brand-navy hover:border-brand-teal hover:bg-brand-teal hover:text-white'
      : 'bg-brand-teal text-white hover:bg-brand-teal-deep',
    lg ? 'h-12 text-base' : sm ? 'h-9 px-3 text-[13px]' : 'h-10 text-sm'
  );

  if (optionsHref) {
    return (
      <Link href={optionsHref} className={buttonClass}>
        <SlidersHorizontal className='size-4' />
        {t('selectOptions')}
      </Link>
    );
  }

  // In the bag: quantity stepper (− qty +) from the design
  return existItem ? (
    <div className={cn('flex flex-wrap items-center gap-3', sm && 'w-full')}>
      <div
        className={cn(
          'flex items-stretch overflow-hidden rounded-full border-2 border-brand-teal bg-white text-brand-teal',
          lg ? 'h-12' : sm ? 'h-9 w-full' : 'h-10'
        )}
      >
        <button
          type='button'
          aria-label={t('removeOne')}
          onClick={handleRemoveFromBag}
          disabled={isPending}
          className={stepButtonClass}
        >
          <Minus className='size-4' />
        </button>
        <span
          className={cn(
            'flex items-center justify-center border-x-2 border-brand-teal font-semibold text-brand-ink',
            sm ? 'min-w-[44px] text-sm' : 'min-w-[54px]'
          )}
        >
          {isPending ? (
            <Loader className='size-4 animate-spin text-brand-teal' />
          ) : (
            existItem.qty
          )}
        </span>
        <button
          type='button'
          aria-label={t('addOneMore')}
          onClick={handleAddToBag}
          disabled={isPending}
          className={stepButtonClass}
        >
          <Plus className='size-4' />
        </button>
      </div>
      {!sm && (
        <Link
          href='/bag'
          className='text-sm font-semibold text-brand-teal hover:underline'
        >
          {t('viewBag')}
        </Link>
      )}
    </div>
  ) : (
    <button
      type='button'
      onClick={handleAddToBag}
      disabled={isPending}
      className={buttonClass}
    >
      {isPending ? (
        <Loader className='size-4 animate-spin' />
      ) : (
        <ShoppingBag className='size-4' />
      )}
      {t('addToBag')}
    </button>
  );
};

// "M / Pink" for analytics (no personal data)
function variantName(item: BagItem) {
  return [item.size, item.color].filter(Boolean).join(' / ');
}

export default AddToBag;
