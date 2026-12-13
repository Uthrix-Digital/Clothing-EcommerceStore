'use server';

import { after } from 'next/server';
import { revalidatePath, updateTag } from 'next/cache';
import { z } from 'zod';
import { Prisma } from '@prisma/client';
import { prisma } from '@/lib/db/prisma';
import { formatError } from '@/lib/utils';
import { requireAdmin } from '@/lib/auth/guards';
import { uploadPublicImage } from '@/lib/storage';
import { notifyIndexNow } from '@/lib/indexnow';
import { AGE_RANGES_CACHE_TAG } from '@/features/age-ranges/constants';
import {
  insertAgeRangeSchema,
  updateAgeRangeSchema,
} from '@/features/age-ranges/schemas';
import { deleteUnusedAgeRangeImages } from '@/features/age-ranges/service';

// Upload an age range photo to Neon Object Storage (age-ranges/ prefix)
export async function uploadAgeRangeImage(formData: FormData) {
  await requireAdmin();

  try {
    const url = await uploadPublicImage(formData.get('file'), 'age-ranges/');
    return { success: true, message: 'Photo uploaded', url };
  } catch (error) {
    return { success: false, message: formatError(error) };
  }
}

// Age ranges show on the home page, the /search sidebar and product pages
function revalidateAgeRangePages() {
  updateTag(AGE_RANGES_CACHE_TAG);
  revalidatePath('/admin/age-ranges', 'layout');
  revalidatePath('/admin/products', 'layout');
  revalidatePath('/', 'layout');
  after(() => notifyIndexNow(['/']));
}

function ageRangeError(error: unknown) {
  if (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === 'P2002'
  ) {
    return 'Another age range already uses this slug';
  }
  return formatError(error);
}

export async function createAgeRange(
  data: z.input<typeof insertAgeRangeSchema>
) {
  await requireAdmin();

  try {
    const ageRange = insertAgeRangeSchema.parse(data);
    await prisma.ageRange.create({ data: ageRange });

    revalidateAgeRangePages();
    return { success: true, message: 'Age range created' };
  } catch (error) {
    return { success: false, message: ageRangeError(error) };
  }
}

export async function updateAgeRange(
  data: z.input<typeof updateAgeRangeSchema>
) {
  await requireAdmin();

  try {
    const { id, ...ageRange } = updateAgeRangeSchema.parse(data);

    const existing = await prisma.ageRange.findFirst({ where: { id } });
    if (!existing) throw new Error('Age range not found');

    await prisma.ageRange.update({ where: { id }, data: ageRange });
    await deleteUnusedAgeRangeImages([existing.image]);

    revalidateAgeRangePages();
    return { success: true, message: 'Age range updated' };
  } catch (error) {
    return { success: false, message: ageRangeError(error) };
  }
}

export async function setAgeRangeActive(id: string, isActive: boolean) {
  await requireAdmin();

  try {
    await prisma.ageRange.update({ where: { id }, data: { isActive } });

    revalidateAgeRangePages();
    return {
      success: true,
      message: isActive ? 'Age range is now shown' : 'Age range hidden',
    };
  } catch (error) {
    return { success: false, message: formatError(error) };
  }
}

// Products only lose the tag (ProductAgeRange rows go with the range)
export async function deleteAgeRange(id: string) {
  await requireAdmin();

  try {
    const existing = await prisma.ageRange.findFirst({ where: { id } });
    if (!existing) throw new Error('Age range not found');

    await prisma.ageRange.delete({ where: { id } });
    await deleteUnusedAgeRangeImages([existing.image]);

    revalidateAgeRangePages();
    return { success: true, message: 'Age range deleted' };
  } catch (error) {
    return { success: false, message: formatError(error) };
  }
}
