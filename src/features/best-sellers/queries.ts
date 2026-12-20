import 'server-only';

import { unstable_cache } from 'next/cache';
import { Prisma } from '@prisma/client';
import { prisma } from '@/lib/db/prisma';
import { requireAdmin } from '@/lib/auth/guards';
import { productOptions } from '@/features/products/options';
import {
  BEST_SELLERS_CACHE_SECONDS,
  BEST_SELLERS_CACHE_TAG,
  DEFAULT_BEST_SELLERS_SETTINGS,
} from '@/features/best-sellers/constants';
import { railIsShown, resolveRail } from '@/features/best-sellers/rail';
import type {
  BestSellerPickRow,
  BestSellersRail,
  BestSellersSettings,
  RailEntry,
} from '@/features/best-sellers/types';
import type { RailProduct } from '@/features/products/types';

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

// The client's Decimal extension hands back price as a string
type RailRow = Omit<
  Prisma.ProductGetPayload<{ select: typeof railProductSelect }>,
  'price'
> & { price: string };

function toRailProduct(p: RailRow): RailProduct {
  return {
    id: p.id,
    slug: p.slug,
    name: p.name,
    brand: p.brand,
    category: p.category.name,
    price: String(p.price),
    stock: p.stock,
    description: p.description,
    image: p.images[0] ?? p.railImage ?? '',
    cutout: p.railImage,
    options: productOptions(p),
  };
}

// The saved settings, or the defaults until an admin saves them
async function readSettings(): Promise<BestSellersSettings> {
  const row = await prisma.bestSellersSettings.findUnique({ where: { id: 1 } });
  if (!row) return { ...DEFAULT_BEST_SELLERS_SETTINGS };
  return {
    isActive: row.isActive,
    title: row.title,
    autoFill: row.autoFill,
    maxProducts: row.maxProducts,
    salesDays: row.salesDays,
    autoplaySeconds: row.autoplaySeconds,
  };
}

// Units sold per product in paid or delivered orders over the last `days`
// (the dashboard's sale rule), most first
async function unitsSold(days: number) {
  const since = new Date(Date.now() - days * 86_400_000);
  const rows = await prisma.$queryRaw<{ productId: string; units: number }[]>`
    SELECT i."productId", sum(i."qty")::int AS "units"
    FROM "OrderItem" i
    JOIN "Order" o ON o."id" = i."orderId"
    WHERE o."status" IN ('PAID', 'DELIVERED')
      AND COALESCE(o."paidAt", o."createdAt") >= ${since}
    GROUP BY i."productId"
    ORDER BY sum(i."qty") DESC, sum(i."qty" * i."price") DESC
    LIMIT 500`;
  return rows;
}

// The products on the rail, in order, with why each is there. Only products
// in stock with a photo hang on it.
async function loadRail(settings: BestSellersSettings): Promise<RailEntry[]> {
  const { maxProducts: max, autoFill, salesDays } = settings;
  const inStock = { stock: { gt: 0 } } satisfies Prisma.ProductWhereInput;

  const [picks, sales] = await Promise.all([
    prisma.bestSellerPick.findMany({
      where: { isActive: true, product: inStock },
      orderBy: [{ position: 'asc' }, { createdAt: 'asc' }],
      select: { product: { select: railProductSelect } },
    }),
    unitsSold(salesDays),
  ]);
  const units = new Map(sales.map((row) => [row.productId, row.units]));
  const picked = picks.map((pick) => pick.product);
  const pickedIds = picked.map((p) => p.id);

  let sold: RailRow[] = [];
  let topUp: RailRow[] = [];
  if (autoFill && picked.length < max) {
    const soldIds = sales
      .map((row) => row.productId)
      .filter((id) => !pickedIds.includes(id));
    const soldRows = await prisma.product.findMany({
      where: { id: { in: soldIds }, ...inStock },
      select: railProductSelect,
    });
    const byId = new Map(soldRows.map((p) => [p.id, p]));
    sold = soldIds.flatMap((id) => byId.get(id) ?? []);

    const missing = max - picked.length - sold.length;
    if (missing > 0) {
      topUp = await prisma.product.findMany({
        where: {
          ...inStock,
          id: { notIn: [...pickedIds, ...sold.map((p) => p.id)] },
        },
        orderBy: [
          { isFeatured: 'desc' },
          { rating: 'desc' },
          { createdAt: 'desc' },
        ],
        take: missing,
        select: railProductSelect,
      });
    }
  }

  const hasPhoto = (p: RailRow) => p.images.length > 0 || !!p.railImage;
  return resolveRail({
    picked: picked.filter(hasPhoto),
    sold: sold.filter(hasPhoto),
    topUp: topUp.filter(hasPhoto),
    autoFill,
    max,
  }).map(({ source, ...row }) => ({
    ...toRailProduct(row),
    source,
    unitsSold: units.get(row.id) ?? 0,
  }));
}

// The home page's rail, or null when it's switched off or has too few
// products. Cached across requests under BEST_SELLERS_CACHE_TAG.
export const getBestSellersRail = unstable_cache(
  async (): Promise<BestSellersRail | null> => {
    const settings = await readSettings();
    if (!settings.isActive) return null;
    const products = await loadRail(settings);
    if (!railIsShown(products.length)) return null;
    return {
      title: settings.title,
      autoplayMs: settings.autoplaySeconds * 1000,
      products,
    };
  },
  ['home-best-sellers-v2'],
  { tags: [BEST_SELLERS_CACHE_TAG], revalidate: BEST_SELLERS_CACHE_SECONDS }
);

// Everything the admin page shows: the settings, the hand-picked products
// (hidden and sold out ones too), what the rail shows right now, and the
// products that can still be picked
export async function getBestSellersAdmin() {
  await requireAdmin();

  const settings = await readSettings();
  const [picks, preview, products] = await Promise.all([
    prisma.bestSellerPick.findMany({
      orderBy: [{ position: 'asc' }, { createdAt: 'asc' }],
      select: {
        id: true,
        position: true,
        isActive: true,
        product: {
          select: {
            id: true,
            name: true,
            slug: true,
            images: true,
            railImage: true,
            stock: true,
          },
        },
      },
    }),
    loadRail(settings),
    prisma.product.findMany({
      where: { bestSellerPick: null },
      orderBy: { name: 'asc' },
      select: { id: true, name: true, stock: true },
    }),
  ]);

  const rows: BestSellerPickRow[] = picks.map(({ product, ...pick }) => ({
    ...pick,
    product: {
      id: product.id,
      name: product.name,
      slug: product.slug,
      image: product.railImage ?? product.images[0] ?? null,
      hasCutout: !!product.railImage,
      stock: product.stock,
    },
  }));

  return { settings, picks: rows, preview, products };
}
