import 'server-only';

import { cache } from 'react';
import { unstable_cache } from 'next/cache';
import { prisma } from '@/lib/db/prisma';
import { convertToPlainObject } from '@/lib/utils';
import {
  BEST_SELLERS_CACHE_SECONDS,
  BEST_SELLERS_CACHE_TAG,
  BEST_SELLERS_DAYS,
  BEST_SELLERS_LIMIT,
  BEST_SELLERS_MIN,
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
import type { RailProduct } from '@/features/products/types';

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
export const getProductBySlug = cache(async (slug: string) => {
  const product = await prisma.product.findFirst({
    where: { slug: slug },
    include: {
      category: { select: { name: true, slug: true } },
      subcategory: {
        select: { name: true, slug: true, isActive: true },
      },
    },
  });
  if (!product) return null;

  // Hidden subcategories don't show in the store
  const { subcategory, ...rest } = product;
  return {
    ...rest,
    colors: parseProductColors(product.colors),
    videos: parseProductVideos(product.videos),
    subcategory: subcategory?.isActive ? subcategory : null,
  };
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
  });
  if (!data) return null;

  return convertToPlainObject({
    ...data,
    colors: parseProductColors(data.colors),
    videos: parseProductVideos(data.videos),
  });
}

// Get all products
export async function getAllProducts({
  query,
  limit = PAGE_SIZE,
  page,
  category,
  subcategory,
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
  price?: string;
  sort?: string;
  // Admin list only: 'low' (at or below LOW_STOCK_THRESHOLD, sold out
  // included) or 'out' (none left)
  stock?: 'low' | 'out';
}) {
  // Query filter
  const queryFilter: Prisma.ProductWhereInput =
    query && query !== 'all'
      ? { name: { contains: query, mode: 'insensitive' } }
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
        category: { select: { name: true, slug: true } },
      },
    }),
    prisma.product.count({ where }),
  ]);

  return {
    data,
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
  return convertToPlainObject(data);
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

const railProductSelect = {
  id: true,
  slug: true,
  name: true,
  brand: true,
  price: true,
  stock: true,
  description: true,
  images: true,
  railImage: true,
  hasColors: true,
  colors: true,
  hasSizes: true,
  sizes: true,
  hasSizeChart: true,
  sizeChart: true,
  category: { select: { name: true } },
} satisfies Prisma.ProductSelect;

// The home page's "The best sellers" rail: in-stock products ranked by units
// sold in paid or delivered orders over the last BEST_SELLERS_DAYS (the
// dashboard's sale rule), topped up with featured, then best rated
// products. Empty when fewer than BEST_SELLERS_MIN qualify, so the section
// hides. Cached across requests under BEST_SELLERS_CACHE_TAG.
export const getBestSellers = unstable_cache(
  async (): Promise<RailProduct[]> => {
    const since = new Date(Date.now() - BEST_SELLERS_DAYS * 86_400_000);
    const sold = await prisma.$queryRaw<{ productId: string }[]>`
      SELECT i."productId"
      FROM "OrderItem" i
      JOIN "Order" o ON o."id" = i."orderId"
      JOIN "Product" p ON p."id" = i."productId"
      WHERE o."status" IN ('PAID', 'DELIVERED')
        AND COALESCE(o."paidAt", o."createdAt") >= ${since}
        AND p."stock" > 0
      GROUP BY i."productId"
      ORDER BY sum(i."qty") DESC, sum(i."qty" * i."price") DESC
      LIMIT ${BEST_SELLERS_LIMIT}`;
    const soldIds = sold.map((row) => row.productId);

    const [bestSellers, topUp] = await Promise.all([
      prisma.product.findMany({
        where: { id: { in: soldIds } },
        select: railProductSelect,
      }),
      soldIds.length < BEST_SELLERS_LIMIT
        ? prisma.product.findMany({
            where: { stock: { gt: 0 }, id: { notIn: soldIds } },
            orderBy: [
              { isFeatured: 'desc' },
              { rating: 'desc' },
              { createdAt: 'desc' },
            ],
            take: BEST_SELLERS_LIMIT - soldIds.length,
            select: railProductSelect,
          })
        : [],
    ]);

    const byId = new Map(bestSellers.map((p) => [p.id, p]));
    const products = [
      ...soldIds.flatMap((id) => byId.get(id) ?? []),
      ...topUp,
    ].filter((p) => p.images.length > 0 || p.railImage);
    if (products.length < BEST_SELLERS_MIN) return [];

    return products.map((p) => ({
      id: p.id,
      slug: p.slug,
      name: p.name,
      brand: p.brand,
      category: p.category.name,
      price: String(p.price),
      stock: p.stock,
      description: p.description,
      image: p.images[0] ?? p.railImage!,
      cutout: p.railImage,
      options: productOptions(p),
    }));
  },
  ['home-best-sellers-v1'],
  { tags: [BEST_SELLERS_CACHE_TAG], revalidate: BEST_SELLERS_CACHE_SECONDS }
);
