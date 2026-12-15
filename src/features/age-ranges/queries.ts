import 'server-only';

import { localizeAgeRange } from '@/features/age-ranges/localize';
import { getLocale } from 'next-intl/server';
import { cache } from 'react';
import { unstable_cache } from 'next/cache';
import { z } from 'zod';
import { prisma } from '@/lib/db/prisma';
import { convertToPlainObject } from '@/lib/utils';
import { AgeRangeOption, StoreAgeRange } from '@/features/age-ranges/types';
import {
  AGE_RANGES_CACHE_SECONDS,
  AGE_RANGES_CACHE_TAG,
} from '@/features/age-ranges/constants';

const ageRangeOrder = [
  { position: 'asc' as const },
  { createdAt: 'asc' as const },
];

// Age ranges the store shows (home "Shop by age", the /search sidebar):
// active ones with at least one product, in position order. Cached per
// request and across requests under AGE_RANGES_CACHE_TAG.
const getCachedStoreAgeRanges = unstable_cache(
    async (): Promise<StoreAgeRange[]> =>
      prisma.ageRange.findMany({
        where: { isActive: true, products: { some: {} } },
        orderBy: ageRangeOrder,
        select: {
          id: true,
          label: true,
          unit: true,
          unitSi: true,
          slug: true,
          image: true,
        },
      }),
    // v2: rows carry unitSi
    ['store-age-ranges-v2'],
    { tags: [AGE_RANGES_CACHE_TAG], revalidate: AGE_RANGES_CACHE_SECONDS }
  );

// Units in the shopper's language (both languages share one cache entry)
export const getStoreAgeRanges = cache(
  async (): Promise<StoreAgeRange[]> => {
    const [ranges, locale] = await Promise.all([
      getCachedStoreAgeRanges(),
      getLocale(),
    ]);
    return ranges.map((range) => localizeAgeRange(range, locale));
  }
);

// Every age range with its product count, for /admin/age-ranges
export async function getAllAgeRangesForAdmin() {
  const data = await prisma.ageRange.findMany({
    orderBy: ageRangeOrder,
    include: { _count: { select: { products: true } } },
  });

  return convertToPlainObject(data);
}

// Choices for the product form (hidden ones included, so products can be
// tagged before a range goes live)
export async function getAgeRangeOptions(): Promise<AgeRangeOption[]> {
  return prisma.ageRange.findMany({
    orderBy: ageRangeOrder,
    select: { id: true, label: true, unit: true, isActive: true },
  });
}

export async function getAgeRangeById(id: string) {
  // A malformed id would make Postgres reject the uuid cast
  if (!z.string().uuid().safeParse(id).success) return null;

  const data = await prisma.ageRange.findFirst({ where: { id } });
  return data ? convertToPlainObject(data) : null;
}
