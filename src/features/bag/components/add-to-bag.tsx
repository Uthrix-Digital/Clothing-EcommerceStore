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
// a compact button (its stepper fills the width and skips the View bag link,
// which the toast already offers); 'icon' is the small square "+" at the
// bottom of a product card's photo (a slim stepper once in the bag). variant 'outline' is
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
  size?: 'icon' | 'sm' | 'default' | 'lg';
  variant?: 'solid' | 'outline';
  missing?: string | null;
  onMissing?: () => void;
  optionsHref?: string;
}) => {
  const lg = size === 'lg';
  const icon = size === 'icon';
  const sm = size === 'sm';
  const stepButtonClass = cn(
    'flex items-center justify-center hover:bg-brand-ink hover:text-white disabled:opacity-60',
    lg ? 'w-12' : icon ? 'w-8' : sm ? 'flex-1' : 'w-10'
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
            className='bg-primary text-white hover:bg-black'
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
    'inline-flex w-full items-center justify-center gap-2 px-4 font-medium uppercase tracking-[0.08em] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:opacity-70',
    variant === 'outline'
      ? 'border border-brand-ink/60 bg-transparent text-brand-ink hover:bg-brand-ink hover:text-white'
      : 'bg-[#D9D9D7] text-brand-ink hover:bg-brand-ink hover:text-white',
    lg ? 'h-12 text-sm' : sm ? 'h-9 px-3 text-[11px]' : 'h-11 text-xs'
  );

  // Small square "+" on a card photo
  const iconClass =
    'flex size-9 items-center justify-center bg-white/80 text-brand-ink backdrop-blur-sm transition-colors hover:bg-brand-ink hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-70';

  if (optionsHref && icon) {
    return (
      <Link
        href={optionsHref}
        aria-label={t('selectOptions')}
        title={t('selectOptions')}
        className={iconClass}
      >
        <Plus className='size-4' strokeWidth={1.5} />
      </Link>
    );
  }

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
          'flex items-stretch overflow-hidden border border-brand-ink/60 text-brand-ink',
          icon ? 'h-9 bg-white/90 backdrop-blur-sm' : 'bg-transparent',
          lg ? 'h-12' : sm ? 'h-9 w-full' : !icon && 'h-11'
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
            'flex items-center justify-center border-x border-brand-ink/60 font-medium text-brand-ink',
            icon
              ? 'min-w-8 text-xs'
              : sm
                ? 'min-w-[44px] text-sm'
                : 'min-w-[54px]'
          )}
        >
          {isPending ? (
            <Loader className='size-4 animate-spin text-brand-ink' />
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
      {!sm && !icon && (
        <Link
          href='/bag'
          className='text-xs uppercase tracking-[0.08em] text-brand-ink underline underline-offset-4 hover:opacity-70'
        >
          {t('viewBag')}
        </Link>
      )}
    </div>
  ) : icon ? (
    <button
      type='button'
      onClick={handleAddToBag}
      disabled={isPending}
      aria-label={t('addToBag')}
      title={t('addToBag')}
      className={iconClass}
    >
      {isPending ? (
        <Loader className='size-4 animate-spin' />
      ) : (
        <Plus className='size-4' strokeWidth={1.5} />
      )}
    </button>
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
