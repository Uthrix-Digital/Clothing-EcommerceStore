import 'server-only';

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
