'use client';

import { useTranslations } from 'next-intl';
import { createContext, useContext, useState, useTransition } from 'react';
import { usePathname } from 'next/navigation';
import { useRouter } from '@/i18n/navigation';
import { useToast } from '@/hooks/use-toast';
import { ToastAction } from '@/components/ui/toast';
import { setWatched } from '@/features/watchlist/actions';
import { WatchlistEntry } from '@/features/watchlist/types';

type WatchlistContextValue = {
  signedIn: boolean;
  count: number;
  // Saved products with their details, for the header drawer
  items: WatchlistEntry[];
  isWatched: (productId: string) => boolean;
  toggle: (productId: string) => void;
  isPending: boolean;
};

const WatchlistContext = createContext<WatchlistContextValue | null>(null);

// Null outside a WatchlistRoot (the heart buttons then render nothing)
export const useWatchlist = () => useContext(WatchlistContext);

// Holds the products the user saved. `entries` comes from the server on every
// render of the layout; a click shows its result at once (an override on top
// of `entries`) and drops the override again if the server refuses.
export const WatchlistProvider = ({
  entries,
  signedIn,
  children,
}: {
  entries: WatchlistEntry[];
  signedIn: boolean;
  children: React.ReactNode;
}) => {
  const router = useRouter();
  const pathname = usePathname();
  const t = useTranslations('watchlist');
  const { toast } = useToast();
  const [isPending, startTransition] = useTransition();
  const [overrides, setOverrides] = useState<Record<string, boolean>>({});

  const saved = new Set(entries.map((entry) => entry.id));
  for (const [productId, watched] of Object.entries(overrides)) {
    if (watched) saved.add(productId);
    else saved.delete(productId);
  }

  const isWatched = (productId: string) => saved.has(productId);
  const items = entries.filter((entry) => saved.has(entry.id));

  const toggle = (productId: string) => {
    if (!signedIn) {
      toast({
        description: t('signInToSave'),
        action: (
          <ToastAction
            altText={t('signIn')}
            onClick={() =>
              router.push(
                `/sign-in?callbackUrl=${encodeURIComponent(pathname)}`
              )
            }
          >
            {t('signIn')}
          </ToastAction>
        ),
      });
      return;
    }

    const watched = !saved.has(productId);
    setOverrides((prev) => ({ ...prev, [productId]: watched }));

    startTransition(async () => {
      const res = await setWatched({ productId, watched });

      if (!res.success) {
        setOverrides((prev) => {
          const next = { ...prev };
          delete next[productId];
          return next;
        });
        toast({ variant: 'destructive', description: res.message });
        return;
      }

      // A product saved from this page isn't in `entries` yet: reload the
      // layout's data so the drawer can show it
      if (watched && !entries.some((entry) => entry.id === productId)) {
        router.refresh();
      }

      toast({
        description: res.message,
        action: watched ? (
          <ToastAction
            altText={t('viewAll')}
            onClick={() => router.push('/watchlist')}
          >
            {t('view')}
          </ToastAction>
        ) : undefined,
      });
    });
  };

  return (
    <WatchlistContext.Provider
      value={{
        signedIn,
        count: saved.size,
        items,
        isWatched,
        toggle,
        isPending,
      }}
    >
      {children}
    </WatchlistContext.Provider>
  );
};
