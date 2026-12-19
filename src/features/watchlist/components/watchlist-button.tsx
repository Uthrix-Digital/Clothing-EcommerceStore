'use client';

import { useTranslations } from 'next-intl';
import { Heart } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useWatchlist } from '@/features/watchlist/components/watchlist-provider';

// Heart on a product image: saves the product to / removes it from the
// watchlist. Renders nothing outside a WatchlistRoot.
const WatchlistButton = ({
  productId,
  productName,
  className,
}: {
  productId: string;
  productName: string;
  className?: string;
}) => {
  const t = useTranslations('watchlist');
  const watchlist = useWatchlist();
  if (!watchlist) return null;

  const watched = watchlist.isWatched(productId);

  return (
    <button
      type='button'
      onClick={() => watchlist.toggle(productId)}
      aria-pressed={watched}
      aria-label={
        watched
          ? t('removeItem', { name: productName })
          : t('saveItem', { name: productName })
      }
      title={watched ? t('remove') : t('save')}
      className={cn(
        'flex size-9 items-center justify-center bg-white/90 text-brand-ink transition hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-ink',
        watched && 'bg-brand-ink text-white hover:bg-black',
        className
      )}
    >
      <Heart
        className={cn('size-4', watched && 'fill-current')}
        strokeWidth={1.75}
      />
    </button>
  );
};

export default WatchlistButton;
