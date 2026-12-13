'use server';

import { after } from 'next/server';
import { revalidatePath, updateTag } from 'next/cache';
import { CATEGORIES_CACHE_TAG } from '@/features/categories/constants';
import { z } from 'zod';
import { Prisma } from '@prisma/client';
import { prisma } from '@/lib/db/prisma';
import { formatError } from '@/lib/utils';
import { requireAdmin } from '@/lib/auth/guards';
import { uploadPublicImage } from '@/lib/storage';
import { notifyIndexNow } from '@/lib/indexnow';
import {
  insertCategorySchema,
  insertSubcategorySchema,
  updateCategorySchema,
  updateSubcategorySchema,
} from '@/features/categories/schemas';
import { deleteUnusedCategoryIcons } from '@/features/categories/service';

// Upload a category icon to Neon Object Storage (categories/ prefix)
export async function uploadCategoryIcon(formData: FormData) {
  await requireAdmin();

  try {
    const url = await uploadPublicImage(formData.get('file'), 'categories/');
    return { success: true, message: 'Icon uploaded', url };
  } catch (error) {
    return { success: false, message: formatError(error) };
  }
}

// Category names and slugs show on every storefront page (header drawer),
// on product pages, in the sitemap and in llms.txt.
function revalidateCategoryPages() {
  updateTag(CATEGORIES_CACHE_TAG);
  revalidatePath('/admin/categories', 'layout');
  revalidatePath('/admin/products');
  revalidatePath('/', 'layout');
  after(() => notifyIndexNow(['/', '/search']));
}

// A unique name or slug clash, in words
function categoryError(error: unknown, what = 'category') {
  if (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === 'P2002'
  ) {
    const target = String(error.meta?.target ?? '');
    return target.includes('slug')
      ? `Another ${what} already uses this slug`
      : `Another ${what} already has this name`;
  }
  return formatError(error);
}

export async function createCategory(
  data: z.input<typeof insertCategorySchema>
) {
  await requireAdmin();

  try {
    const category = insertCategorySchema.parse(data);
    await prisma.category.create({ data: category });

    revalidateCategoryPages();
    return { success: true, message: 'Category created' };
  } catch (error) {
    return { success: false, message: categoryError(error) };
  }
}

export async function updateCategory(
  data: z.input<typeof updateCategorySchema>
) {
  await requireAdmin();

  try {
    const { id, ...category } = updateCategorySchema.parse(data);

    const existing = await prisma.category.findFirst({ where: { id } });
    if (!existing) throw new Error('Category not found');

    await prisma.category.update({ where: { id }, data: category });
    await deleteUnusedCategoryIcons([existing.icon]);

    revalidateCategoryPages();
    return { success: true, message: 'Category updated' };
  } catch (error) {
    return { success: false, message: categoryError(error) };
  }
}

// Show or hide a category in the store without opening the form
export async function setCategoryActive(id: string, isActive: boolean) {
  await requireAdmin();

  try {
    await prisma.category.update({ where: { id }, data: { isActive } });

    revalidateCategoryPages();
    return {
      success: true,
      message: isActive ? 'Category is now shown' : 'Category hidden',
    };
  } catch (error) {
    return { success: false, message: formatError(error) };
  }
}

// Only an empty category can go: products must be moved to another first
export async function deleteCategory(id: string) {
  await requireAdmin();

  try {
    const existing = await prisma.category.findFirst({
      where: { id },
      include: { _count: { select: { products: true } } },
    });
    if (!existing) throw new Error('Category not found');

    const count = existing._count.products;
    if (count > 0) {
      throw new Error(
        `Move its ${count} ${count === 1 ? 'product' : 'products'} to another category first`
      );
    }

    await prisma.category.delete({ where: { id } });
    await deleteUnusedCategoryIcons([existing.icon]);

    revalidateCategoryPages();
    return { success: true, message: 'Category deleted' };
  } catch (error) {
    return { success: false, message: formatError(error) };
  }
}

// Subcategories (managed on their category's admin page). Same storefront
// pages as categories: the /search sidebar, product pages, the sitemap.

export async function createSubcategory(
  data: z.input<typeof insertSubcategorySchema>
) {
  await requireAdmin();

  try {
    const subcategory = insertSubcategorySchema.parse(data);
    const category = await prisma.category.findFirst({
      where: { id: subcategory.categoryId },
      select: { id: true },
    });
    if (!category) throw new Error('Category not found');

    await prisma.subcategory.create({ data: subcategory });

    revalidateCategoryPages();
    return { success: true, message: 'Subcategory created' };
  } catch (error) {
    return {
      success: false,
      message: categoryError(error, 'subcategory in this category'),
    };
  }
}

// A subcategory stays in its category: products filed under it must stay
// consistent with their own category.
export async function updateSubcategory(
  data: z.input<typeof updateSubcategorySchema>
) {
  await requireAdmin();

  try {
    const { id, categoryId, ...subcategory } =
      updateSubcategorySchema.parse(data);

    const existing = await prisma.subcategory.findFirst({ where: { id } });
    if (!existing) throw new Error('Subcategory not found');
    if (existing.categoryId !== categoryId) {
      throw new Error('A subcategory cannot move to another category');
    }

    await prisma.subcategory.update({ where: { id }, data: subcategory });

    revalidateCategoryPages();
    return { success: true, message: 'Subcategory updated' };
  } catch (error) {
    return {
      success: false,
      message: categoryError(error, 'subcategory in this category'),
    };
  }
}

export async function setSubcategoryActive(id: string, isActive: boolean) {
  await requireAdmin();

  try {
    await prisma.subcategory.update({ where: { id }, data: { isActive } });

    revalidateCategoryPages();
    return {
      success: true,
      message: isActive ? 'Subcategory is now shown' : 'Subcategory hidden',
    };
  } catch (error) {
    return { success: false, message: formatError(error) };
  }
}

// Its products stay in the main category, with no subcategory
// (Product.subcategoryId is SET NULL)
export async function deleteSubcategory(id: string) {
  await requireAdmin();

  try {
    const existing = await prisma.subcategory.findFirst({
      where: { id },
      include: { _count: { select: { products: true } } },
    });
    if (!existing) throw new Error('Subcategory not found');

    await prisma.subcategory.delete({ where: { id } });

    revalidateCategoryPages();
    const count = existing._count.products;
    return {
      success: true,
      message:
        count > 0
          ? `Subcategory deleted. Its ${count} ${count === 1 ? 'product stays' : 'products stay'} in the main category.`
          : 'Subcategory deleted',
    };
  } catch (error) {
    return { success: false, message: formatError(error) };
  }
}
