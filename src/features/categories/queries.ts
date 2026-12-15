import 'server-only';

import { localizeNamed } from '@/features/products/localize';
import { getLocale } from 'next-intl/server';
import { cache } from 'react';
import { unstable_cache } from 'next/cache';
import { z } from 'zod';
import { prisma } from '@/lib/db/prisma';
import { convertToPlainObject } from '@/lib/utils';
import { CategoryOption, StoreCategory } from '@/features/categories/types';
import {
  CATEGORIES_CACHE_SECONDS,
  CATEGORIES_CACHE_TAG,
} from '@/features/categories/constants';

const categoryOrder = [{ position: 'asc' as const }, { name: 'asc' as const }];

// Categories the store lists (home "Shop by category", the categories drawer,
// the /search sidebar): active ones with at least one product, in position
// order. Cached per request (the header and the page both ask for it) and
// across requests under CATEGORIES_CACHE_TAG.
const getCachedStoreCategories = unstable_cache(
    async (): Promise<StoreCategory[]> => {
      const data = await prisma.category.findMany({
        where: { isActive: true, products: { some: {} } },
        orderBy: categoryOrder,
        select: {
          id: true,
          name: true,
          nameSi: true,
          slug: true,
          icon: true,
          _count: { select: { products: true } },
          subcategories: {
            where: { isActive: true, products: { some: {} } },
            orderBy: categoryOrder,
            select: {
              id: true,
              name: true,
              nameSi: true,
              slug: true,
              _count: { select: { products: true } },
            },
          },
        },
      });

      return data.map(({ _count, subcategories, ...category }) => ({
        ...category,
        productCount: _count.products,
        subcategories: subcategories.map(({ _count, ...sub }) => ({
          ...sub,
          productCount: _count.products,
        })),
      }));
    },
    // v2: rows carry nameSi
    ['store-categories-v2'],
    { tags: [CATEGORIES_CACHE_TAG], revalidate: CATEGORIES_CACHE_SECONDS }
  );

// Names in the shopper's language (both languages share one cache entry)
export const getStoreCategories = cache(
  async (): Promise<StoreCategory[]> => {
    const [categories, locale] = await Promise.all([
      getCachedStoreCategories(),
      getLocale(),
    ]);
    return categories.map((category) => ({
      ...localizeNamed(category, locale),
      subcategories: category.subcategories.map((sub) =>
        localizeNamed(sub, locale)
      ),
    }));
  }
);

// The category behind a /search?category= value: its slug, or (for links
// from before categories had slugs) its exact name, ignoring case.
// The name comes in the shopper's language.
export async function findCategoryByParam(param: string) {
  const found =
    (await prisma.category.findUnique({ where: { slug: param } })) ??
    (await prisma.category.findFirst({
      where: { name: { equals: param.trim(), mode: 'insensitive' } },
    }));
  return found ? localizeNamed(found, await getLocale()) : null;
}

// Every category with its product count and subcategory names, for
// /admin/categories
export async function getAllCategoriesForAdmin() {
  const data = await prisma.category.findMany({
    orderBy: categoryOrder,
    include: {
      _count: { select: { products: true } },
      subcategories: {
        orderBy: categoryOrder,
        select: { id: true, name: true, isActive: true },
      },
    },
  });

  return convertToPlainObject(data);
}

// Choices for the product form's category picker (hidden ones included, so
// a product can be filed before its category goes live)
export async function getCategoryOptions(): Promise<CategoryOption[]> {
  return prisma.category.findMany({
    orderBy: categoryOrder,
    select: {
      id: true,
      name: true,
      isActive: true,
      subcategories: {
        orderBy: categoryOrder,
        select: { id: true, name: true, isActive: true },
      },
    },
  });
}

export async function getCategoryById(id: string) {
  // A malformed id would make Postgres reject the uuid cast
  if (!z.string().uuid().safeParse(id).success) return null;

  const data = await prisma.category.findFirst({ where: { id } });
  return data ? convertToPlainObject(data) : null;
}

// A category's subcategories with their product counts, for its admin page
export async function getSubcategoriesForAdmin(categoryId: string) {
  const data = await prisma.subcategory.findMany({
    where: { categoryId },
    orderBy: categoryOrder,
    include: { _count: { select: { products: true } } },
  });

  return convertToPlainObject(data);
}

export async function getSubcategoryById(id: string) {
  if (!z.string().uuid().safeParse(id).success) return null;

  const data = await prisma.subcategory.findFirst({ where: { id } });
  return data ? convertToPlainObject(data) : null;
}

// The subcategory behind ?category=<slug>&sub=<slug>, or null
export async function findSubcategory(categoryId: string, slug: string) {
  const found = await prisma.subcategory.findUnique({
    where: { categoryId_slug: { categoryId, slug } },
    select: { id: true, name: true, nameSi: true, slug: true, isActive: true },
  });
  return found ? localizeNamed(found, await getLocale()) : null;
}
