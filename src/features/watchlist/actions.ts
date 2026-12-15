'use server';

import { TranslatableError } from '@/i18n/translatable-error';
import { localizedError } from '@/i18n/errors';
import { getTranslations } from 'next-intl/server';
import { revalidatePath } from 'next/cache';
import { prisma } from '@/lib/db/prisma';
import { getSession } from '@/lib/auth/guards';
import { setWatchedSchema } from '@/features/watchlist/schemas';

// Save a product to, or remove it from, the signed-in user's watchlist.
// Guests get a message instead (the heart button asks them to sign in first).
export async function setWatched(data: {
  productId: string;
  watched: boolean;
}) {
  try {
    const t = await getTranslations('watchlist');
    const { productId, watched } = setWatchedSchema.parse(data);

    const userId = (await getSession())?.user?.id;
    if (!userId) {
      return {
        success: false,
        message: t('signInToSave'),
      };
    }

    if (watched) {
      const product = await prisma.product.findFirst({
        where: { id: productId },
        select: { name: true },
      });
      if (!product) throw new TranslatableError('reviews.productNotFound');

      await prisma.watchlistItem.createMany({
        data: [{ userId, productId }],
        skipDuplicates: true,
      });
      revalidatePath('/watchlist');
      return {
        success: true,
        message: t('saved', { name: product.name }),
      };
    }

    await prisma.watchlistItem.deleteMany({ where: { userId, productId } });
    revalidatePath('/watchlist');
    return { success: true, message: t('removed') };
  } catch (error) {
    return { success: false, message: await localizedError(error) };
  }
}
