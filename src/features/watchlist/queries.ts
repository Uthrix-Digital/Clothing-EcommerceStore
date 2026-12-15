import 'server-only';

import { localizeProduct } from '@/features/products/localize';
import { getLocale } from 'next-intl/server';
import { cache } from 'react';
import { prisma } from '@/lib/db/prisma';
import { getSession } from '@/lib/auth/guards';
import { convertToPlainObject } from '@/lib/utils';
import { WatchlistEntry } from '@/features/watchlist/types';
import { requiresOptions } from '@/features/products/options';

// The signed-in user's saved products, last saved first, for the heart
// buttons, the header count and the header drawer. Empty for guests. Cached
// per request.
export const getMyWatchlistEntries = cache(
  async (): Promise<WatchlistEntry[]> => {
    const userId = (await getSession())?.user?.id;
    if (!userId) return [];

    const rows = await prisma.watchlistItem.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      select: {
        product: {
          select: {
            id: true,
            name: true,
            nameSi: true,
            slug: true,
            images: true,
            price: true,
            stock: true,
            hasColors: true,
            colors: true,
            hasSizes: true,
            sizes: true,
            hasSizeChart: true,
            sizeChart: true,
          },
        },
      },
    });

    const locale = await getLocale();
    return convertToPlainObject(
      rows.map(({ product }) => ({
        id: product.id,
        name: localizeProduct(product, locale).name,
        slug: product.slug,
        price: product.price,
        stock: product.stock,
        image: product.images[0],
        needsOptions: requiresOptions(product),
      }))
    );
  }
);

// The user's saved products, last saved first, for /watchlist
export async function getMyWatchlist(userId: string) {
  const rows = await prisma.watchlistItem.findMany({
    where: { userId },
    orderBy: { createdAt: 'desc' },
    include: { product: true },
  });
  const locale = await getLocale();

  return convertToPlainObject(
    rows.map((row) => localizeProduct(row.product, locale))
  );
}
