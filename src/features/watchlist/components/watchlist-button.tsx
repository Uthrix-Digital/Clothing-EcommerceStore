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
        'flex size-9 items-center justify-center rounded-full border border-brand-line bg-white text-brand-navy transition hover:border-brand-rose hover:text-brand-rose focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-teal',
        watched && 'border-brand-rose bg-brand-rose text-white hover:text-white',
        className
      )}
    >
      <Heart
        className={cn(
          'size-[18px]',
          watched && 'fill-current'
        )}
        strokeWidth={1.75}
      />
    </button>
  );
};

export default WatchlistButton;
