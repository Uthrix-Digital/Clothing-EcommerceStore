import 'server-only';

import { localizeAgeRange } from '@/features/age-ranges/localize';
import { localizeProduct } from '@/features/products/localize';
import { getLocale } from 'next-intl/server';
import { cache } from 'react';
import { prisma } from '@/lib/db/prisma';
import { convertToPlainObject } from '@/lib/utils';
import {
  LATEST_PRODUCTS_LIMIT,
  LOW_STOCK_THRESHOLD,
  NEW_ARRIVALS_CATEGORY,
  NEW_ARRIVALS_LIMIT,
} from '@/features/products/constants';
import { PAGE_SIZE } from '@/config/pagination';
import { Prisma } from '@prisma/client';
import { requireAdmin } from '@/lib/auth/guards';
import {
  parseProductColors,
  productOptions,
} from '@/features/products/options';
import { parseProductVideos } from '@/features/products/videos';

// Get latest products
export async function getLatestProducts() {
  const data = await prisma.product.findMany({
    take: LATEST_PRODUCTS_LIMIT,
    orderBy: { createdAt: 'desc' },
  });

  return convertToPlainObject(data);
}

// Get single product by it's slug. Cached per request: the product page's
// generateMetadata and the page itself both ask for it.
// `colors` and `videos` come back parsed (the JSON column is checked here).
// Names and descriptions come in the shopper's language (localizeProduct).
export const getProductBySlug = cache(async (slug: string) => {
  const [product, locale] = await Promise.all([
    prisma.product.findFirst({
      where: { slug: slug },
      include: {
        category: { select: { name: true, nameSi: true, slug: true } },
        subcategory: {
          select: { name: true, nameSi: true, slug: true, isActive: true },
        },
        ageRanges: {
          where: { ageRange: { isActive: true } },
          orderBy: { ageRange: { position: 'asc' } },
          select: {
            ageRange: {
              select: { label: true, unit: true, unitSi: true, slug: true },
            },
          },
        },
      },
    }),
    getLocale(),
  ]);
  if (!product) return null;

  // Hidden subcategories and age ranges don't show in the store
  const { subcategory, ageRanges, ...rest } = product;
  return localizeProduct(
    {
      ...rest,
      colors: parseProductColors(product.colors),
      videos: parseProductVideos(product.videos),
      subcategory: subcategory?.isActive ? subcategory : null,
      ageRanges: ageRanges.map((a) => localizeAgeRange(a.ageRange, locale)),
    },
    locale
  );
});

// Every product, lightest fields first: for the sitemap and llms.txt
export async function getCatalogForCrawlers() {
  const data = await prisma.product.findMany({
    select: {
      id: true,
      name: true,
      slug: true,
      category: { select: { name: true, slug: true, isActive: true } },
      subcategory: { select: { slug: true, isActive: true } },
      brand: true,
      description: true,
      images: true,
      price: true,
      stock: true,
      rating: true,
      numReviews: true,
      updatedAt: true,
    },
    orderBy: [{ category: { position: 'asc' } }, { name: 'asc' }],
  });

  // Hidden categories have no listing to point crawlers at
  return convertToPlainObject(
    data.map(({ category, subcategory, ...p }) => ({
      ...p,
      category: category.name,
      categorySlug: category.isActive ? category.slug : null,
      subcategorySlug:
        category.isActive && subcategory?.isActive ? subcategory.slug : null,
    }))
  );
}

// Get single product by it's ID
export async function getProductById(productId: string) {
  const data = await prisma.product.findFirst({
    where: { id: productId },
    include: { ageRanges: { select: { ageRangeId: true } } },
  });
  if (!data) return null;

  const { ageRanges, ...product } = data;
  return convertToPlainObject({
    ...product,
    colors: parseProductColors(product.colors),
    videos: parseProductVideos(product.videos),
    ageRangeIds: ageRanges.map((a) => a.ageRangeId),
  });
}

// Get all products
export async function getAllProducts({
  query,
  limit = PAGE_SIZE,
  page,
  category,
  subcategory,
  age,
  price,
  sort,
  stock,
}: {
  query: string;
  limit?: number;
  page: number;
  category?: string;
  // A subcategory slug: only counts together with a (real) category
  subcategory?: string;
  // An age range slug
  age?: string;
  price?: string;
  sort?: string;
  // Admin list only: 'low' (at or below LOW_STOCK_THRESHOLD, sold out
  // included) or 'out' (none left)
  stock?: 'low' | 'out';
}) {
  // Query filter
  const queryFilter: Prisma.ProductWhereInput =
    query && query !== 'all'
      ? {
          // Shoppers may type the English or the Sinhala name
          OR: [
            { name: { contains: query, mode: 'insensitive' } },
            { nameSi: { contains: query, mode: 'insensitive' } },
          ],
        }
      : {};

  // Category filter, by slug. "New arrivals" is not a stored category: it narrows the
  // listing to the newest NEW_ARRIVALS_LIMIT products by date added.
  const categoryFilter: Prisma.ProductWhereInput =
    category === NEW_ARRIVALS_CATEGORY
      ? {
          id: {
            in: (
              await prisma.product.findMany({
                select: { id: true },
                orderBy: { createdAt: 'desc' },
                take: NEW_ARRIVALS_LIMIT,
              })
            ).map((p) => p.id),
          },
        }
      : category && category !== 'all'
        ? {
            category: { slug: category },
            // Subcategory slugs are unique within their category only
            ...(subcategory && subcategory !== 'all'
              ? {
                  subcategory: {
                    slug: subcategory,
                    category: { slug: category },
                  },
                }
              : {}),
          }
        : {};

  // Age filter, by the range's slug
  const ageFilter: Prisma.ProductWhereInput =
    age && age !== 'all'
      ? { ageRanges: { some: { ageRange: { slug: age } } } }
      : {};

  // Price filter
  const priceFilter: Prisma.ProductWhereInput =
    price && price !== 'all'
      ? {
          price: {
            gte: Number(price.split('-')[0]),
            lte: Number(price.split('-')[1]),
          },
        }
      : {};

  const stockFilter: Prisma.ProductWhereInput =
    stock === 'out'
      ? { stock: { lte: 0 } }
      : stock === 'low'
        ? { stock: { lte: LOW_STOCK_THRESHOLD } }
        : {};

  const where: Prisma.ProductWhereInput = {
    ...queryFilter,
    ...categoryFilter,
    ...ageFilter,
    ...priceFilter,
    ...stockFilter,
  };

  const [data, dataCount] = await Promise.all([
    prisma.product.findMany({
      where,
      orderBy:
        sort === 'lowest'
          ? { price: 'asc' }
          : sort === 'highest'
            ? { price: 'desc' }
            : sort === 'rating'
              ? { rating: 'desc' }
              : { createdAt: 'desc' },
      skip: (page - 1) * limit,
      take: limit,
      include: {
        category: { select: { name: true, nameSi: true, slug: true } },
      },
    }),
    prisma.product.count({ where }),
  ]);
  const locale = await getLocale();

  return {
    data: data.map((product) => localizeProduct(product, locale)),
    totalPages: Math.ceil(dataCount / limit),
  };
}

// Headline stock figures for the admin products list
export async function getProductStockSummary() {
  await requireAdmin();

  const [products, lowStock, outOfStock, units] = await Promise.all([
    prisma.product.count(),
    prisma.product.count({
      where: { stock: { gt: 0, lte: LOW_STOCK_THRESHOLD } },
    }),
    prisma.product.count({ where: { stock: { lte: 0 } } }),
    prisma.product.aggregate({
      where: { stock: { gt: 0 } },
      _sum: { stock: true },
    }),
  ]);

  return {
    products,
    lowStock,
    outOfStock,
    unitsInStock: units._sum.stock ?? 0,
  };
}

// Get featured products
export async function getFeaturedProducts() {
  const data = await prisma.product.findMany({
    where: { isFeatured: true },
    orderBy: { createdAt: 'desc' },
    take: 10,
  });
  const locale = await getLocale();

  return convertToPlainObject(
    data.map((product) => localizeProduct(product, locale))
  );
}

// A product's stock ledger, newest first, for the admin product page
export async function getStockMovements(productId: string, take = 20) {
  await requireAdmin();

  return prisma.stockMovement.findMany({
    where: { productId },
    orderBy: { createdAt: 'desc' },
    take,
    include: { user: { select: { name: true } } },
  });
}

// Every product as a choice for an order entered in the admin
export async function getProductOptions() {
  await requireAdmin();

  const products = await prisma.product.findMany({
    orderBy: { name: 'asc' },
    select: {
      id: true,
      name: true,
      price: true,
      stock: true,
      images: true,
      hasColors: true,
      colors: true,
      hasSizes: true,
      sizes: true,
      hasSizeChart: true,
      sizeChart: true,
    },
  });
  // The sizes and colours the store offers, as suggestions for the order
  // form (an entered order may still note something custom)
  return convertToPlainObject(
    products.map(({ id, name, price, stock, ...rest }) => {
      const options = productOptions(rest);
      return {
        id,
        name,
        price,
        stock,
        sizes: options.sizes,
        colors: options.colors.map((c) => c.name),
      };
    })
  );
}
