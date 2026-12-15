import 'server-only';

import { localizeProduct } from '@/features/products/localize';
import { getLocale } from 'next-intl/server';
import { cookies } from 'next/headers';
import { calcPrice } from '@/features/bag/pricing';
import { BagItem } from '@/features/bag/types';
import { convertToPlainObject } from '@/lib/utils';
import { getSession } from '@/lib/auth/guards';
import { prisma } from '@/lib/db/prisma';

// The UI calls it a "bag"; the database keeps the original names (the Cart
// model and the sessionCartId cookie), so no migration was needed.
export async function getMyBag() {
  // Check for bag cookie
  const sessionCartId = (await cookies()).get('sessionCartId')?.value;
  if (!sessionCartId) throw new Error('Bag session not found');

  // Get session and user ID
  const session = await getSession();
  const userId = session?.user?.id ? (session.user.id as string) : undefined;

  // Get user bag from database
  const bag = await prisma.cart.findFirst({
    where: userId ? { userId: userId } : { sessionCartId: sessionCartId },
  });

  if (!bag) return undefined;

  // Price from the items with the current rules (features/bag/pricing.ts),
  // not the totals stored on the row: those are only rewritten when the bag
  // changes, so they go stale when shipping or tax rules change. Checkout and
  // createOrder read the bag through here.
  const items = bag.items as BagItem[];
  return convertToPlainObject({
    ...bag,
    items,
    ...calcPrice(items),
  });
}

// The bag for display: line names in the shopper's language. The stored bag
// keeps the English names (orders and the admin read them), so actions use
// getMyBag() and pages that only show the bag use this.
export async function getMyBagForDisplay() {
  const bag = await getMyBag();
  if (!bag || bag.items.length === 0) return bag;

  const locale = await getLocale();
  if (locale === 'en') return bag;

  const products = await prisma.product.findMany({
    where: { id: { in: [...new Set(bag.items.map((i) => i.productId))] } },
    select: { id: true, name: true, nameSi: true },
  });
  const names = new Map(
    products.map((p) => [p.id, localizeProduct(p, locale).name])
  );
  return {
    ...bag,
    items: bag.items.map((item) => ({
      ...item,
      name: names.get(item.productId) ?? item.name,
    })),
  };
}
