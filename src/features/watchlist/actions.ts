'use server';

import { formatError } from '@/lib/utils';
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
    const { productId, watched } = setWatchedSchema.parse(data);

    const userId = (await getSession())?.user?.id;
    if (!userId) {
      return {
        success: false,
        message: 'Sign in to save products to your watchlist',
      };
    }

    if (watched) {
      const product = await prisma.product.findFirst({
        where: { id: productId },
        select: { name: true },
      });
      if (!product) throw new Error('Product not found');

      await prisma.watchlistItem.createMany({
        data: [{ userId, productId }],
        skipDuplicates: true,
      });
      revalidatePath('/watchlist');
      return {
        success: true,
        message: `${product.name} saved to your watchlist`,
      };
    }

    await prisma.watchlistItem.deleteMany({ where: { userId, productId } });
    revalidatePath('/watchlist');
    return { success: true, message: 'Removed from your watchlist' };
  } catch (error) {
    return { success: false, message: formatError(error) };
  }
}
