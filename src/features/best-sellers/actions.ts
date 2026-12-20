'use server';

import { revalidatePath, updateTag } from 'next/cache';
import { z } from 'zod';
import { prisma } from '@/lib/db/prisma';
import { requireAdmin } from '@/lib/auth/guards';
import { formatError } from '@/lib/utils';
import {
  bestSellerPickIdSchema,
  bestSellersSettingsSchema,
} from '@/features/best-sellers/schemas';
import { BEST_SELLERS_CACHE_TAG } from '@/features/best-sellers/constants';

const ADMIN_PATH = '/admin/banners/best-sellers';

// The rail is cached: show changes on the home page at once
function revalidateBestSellers() {
  updateTag(BEST_SELLERS_CACHE_TAG);
  revalidatePath(ADMIN_PATH);
  revalidatePath('/');
}

export async function saveBestSellersSettings(
  data: z.input<typeof bestSellersSettingsSchema>
) {
  await requireAdmin();

  try {
    const settings = bestSellersSettingsSchema.parse(data);
    await prisma.bestSellersSettings.upsert({
      where: { id: 1 },
      create: { id: 1, ...settings },
      update: settings,
    });
    revalidateBestSellers();
    return { success: true, message: 'Best sellers settings saved' };
  } catch (error) {
    return { success: false, message: formatError(error) };
  }
}

// Pins a product to the rail, after the other picks
export async function addBestSellerPick(productId: string) {
  await requireAdmin();

  try {
    const id = bestSellerPickIdSchema.parse(productId);
    const product = await prisma.product.findUnique({
      where: { id },
      select: { id: true, bestSellerPick: { select: { id: true } } },
    });
    if (!product) throw new Error('Product not found');
    if (product.bestSellerPick)
      throw new Error('That product is already picked');

    const last = await prisma.bestSellerPick.aggregate({
      _max: { position: true },
    });
    await prisma.bestSellerPick.create({
      data: { productId: id, position: (last._max.position ?? -1) + 1 },
    });
    revalidateBestSellers();
    return { success: true, message: 'Product added to the best sellers' };
  } catch (error) {
    return { success: false, message: formatError(error) };
  }
}

export async function removeBestSellerPick(id: string) {
  await requireAdmin();

  try {
    await prisma.bestSellerPick.delete({
      where: { id: bestSellerPickIdSchema.parse(id) },
    });
    revalidateBestSellers();
    return { success: true, message: 'Product removed from the picks' };
  } catch (error) {
    return { success: false, message: formatError(error) };
  }
}

export async function setBestSellerPickActive(id: string, isActive: boolean) {
  await requireAdmin();

  try {
    await prisma.bestSellerPick.update({
      where: { id: bestSellerPickIdSchema.parse(id) },
      data: { isActive },
    });
    revalidateBestSellers();
    return {
      success: true,
      message: isActive ? 'Shown on the rail' : 'Hidden from the rail',
    };
  } catch (error) {
    return { success: false, message: formatError(error) };
  }
}

// Moves a pick one place up (-1) or down (1). Positions are renumbered
// 0, 1, 2… so gaps and ties from older rows sort themselves out.
export async function moveBestSellerPick(id: string, direction: -1 | 1) {
  await requireAdmin();

  try {
    const pickId = bestSellerPickIdSchema.parse(id);
    await prisma.$transaction(async (tx) => {
      const picks = await tx.bestSellerPick.findMany({
        orderBy: [{ position: 'asc' }, { createdAt: 'asc' }],
        select: { id: true },
      });
      const ids = picks.map((pick) => pick.id);
      const from = ids.indexOf(pickId);
      if (from === -1) throw new Error('Pick not found');
      const to = from + (direction < 0 ? -1 : 1);
      if (to < 0 || to >= ids.length) return;
      [ids[from], ids[to]] = [ids[to], ids[from]];
      await Promise.all(
        ids.map((pick, position) =>
          tx.bestSellerPick.update({ where: { id: pick }, data: { position } })
        )
      );
    });
    revalidateBestSellers();
    return { success: true, message: 'Order updated' };
  } catch (error) {
    return { success: false, message: formatError(error) };
  }
}
