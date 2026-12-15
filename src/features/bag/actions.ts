'use server';

import { getTranslations } from 'next-intl/server';
import { cookies } from 'next/headers';
import { BagItem, BagLine } from '@/features/bag/types';
import { localizedError } from '@/i18n/errors';
import { getSession } from '@/lib/auth/guards';
import { prisma } from '@/lib/db/prisma';
import { bagLineSchema, insertBagSchema } from '@/features/bag/schemas';
import { revalidatePath } from 'next/cache';
import { Prisma } from '@prisma/client';
import { getMyBag } from '@/features/bag/queries';
import { calcPrice } from '@/features/bag/pricing';
import { sameLine } from '@/features/bag/lines';
import {
  describeSelection,
  imagesForColor,
  productOptions,
  resolveSelection,
} from '@/features/products/options';

// Adds one of a product, in the size and colour picked, to the bag. Only the
// product id and the options come from the browser: the name, price and
// image are read from the product, so a tampered request can't change them.
// Adding the same product in another size or colour starts a new line.
export async function addItemToBag(data: BagLine | BagItem) {
  const t = await getTranslations('bag');
  try {
    // Check for bag cookie
    const sessionCartId = (await cookies()).get('sessionCartId')?.value;
    if (!sessionCartId) throw new Error(t('errors.sessionNotFound'));

    // Get session and user ID
    const session = await getSession();
    const userId = session?.user?.id ? (session.user.id as string) : undefined;

    // Get bag
    const bag = await getMyBag();
    const items = (bag?.items ?? []) as BagItem[];

    const pick = bagLineSchema.parse(data);

    // Find product in database
    const product = await prisma.product.findFirst({
      where: { id: pick.productId },
    });
    if (!product) throw new Error(t('errors.productNotFound'));

    // A line already in the bag (the + button) is matched as it was saved,
    // so it keeps working if the product's options change later
    let existItem = items.find((x) => sameLine(x, pick));

    let newItem: BagItem | undefined;
    if (!existItem) {
      const selection = resolveSelection(productOptions(product), pick);
      if (!selection.ok) throw new Error(t(`errors.${selection.code}`));

      const line: BagLine = {
        productId: product.id,
        size: selection.size,
        color: selection.color?.name ?? null,
      };
      existItem = items.find((x) => sameLine(x, line));
      if (!existItem) {
        newItem = {
          ...line,
          name: product.name,
          slug: product.slug,
          price: product.price,
          qty: 1,
          // The picked colour's photo, so the bag shows what was chosen
          image: imagesForColor(product.images, selection.color)[0],
        };
      }
    }

    // Stock covers every line of this product, whatever the options
    const inBag = items
      .filter((x) => x.productId === product.id)
      .reduce((sum, x) => sum + x.qty, 0);
    if (product.stock < inBag + 1) throw new Error(t('errors.notEnoughStock'));

    if (existItem) existItem.qty += 1;
    else items.push(newItem!);

    const options = describeSelection(newItem ?? existItem!, {
      size: (size) => t('selection.size', { size }),
      color: (color) => t('selection.color', { color }),
    });
    const label = options ? `${product.name} (${options})` : product.name;

    if (!bag) {
      // Create new bag object
      const newBag = insertBagSchema.parse({
        userId: userId,
        items,
        sessionCartId: sessionCartId,
        ...calcPrice(items),
      });

      await prisma.cart.create({ data: newBag });
    } else {
      await prisma.cart.update({
        where: { id: bag.id },
        data: {
          items: items as Prisma.CartUpdateitemsInput[],
          ...calcPrice(items),
        },
      });
    }

    revalidatePath(`/product/${product.slug}`);

    return {
      success: true,
      message: existItem
        ? t('messages.updated', { label })
        : t('messages.added', { label }),
    };
  } catch (error) {
    return {
      success: false,
      message: await localizedError(error),
    };
  }
}

// Takes one off a bag line, or the whole line with `all`
async function takeFromBag(data: BagLine, all: boolean) {
  const t = await getTranslations('bag');
  // Check for bag cookie
  const sessionCartId = (await cookies()).get('sessionCartId')?.value;
  if (!sessionCartId) throw new Error(t('errors.sessionNotFound'));

  const line = bagLineSchema.parse(data);

  // Get user bag
  const bag = await getMyBag();
  if (!bag) throw new Error(t('errors.bagNotFound'));

  // Check for item
  const items = bag.items as BagItem[];
  const exist = items.find((x) => sameLine(x, line));
  if (!exist) throw new Error(t('errors.itemNotFound'));

  const remaining =
    all || exist.qty === 1
      ? items.filter((x) => x !== exist)
      : items.map((x) => (x === exist ? { ...x, qty: x.qty - 1 } : x));

  // Update bag in database
  await prisma.cart.update({
    where: { id: bag.id },
    data: {
      items: remaining as Prisma.CartUpdateitemsInput[],
      ...calcPrice(remaining),
    },
  });

  revalidatePath(`/product/${exist.slug}`);
  return exist;
}

export async function removeItemFromBag(line: BagLine) {
  try {
    const item = await takeFromBag(line, false);
    const t = await getTranslations('bag');
    return {
      success: true,
      message: t('messages.removedOne', { name: item.name }),
    };
  } catch (error) {
    return { success: false, message: await localizedError(error) };
  }
}

// Removes a whole line (every unit of it) at once
export async function deleteBagLine(line: BagLine) {
  try {
    const item = await takeFromBag(line, true);
    const t = await getTranslations('bag');
    return {
      success: true,
      message: t('messages.removed', { name: item.name }),
    };
  } catch (error) {
    return { success: false, message: await localizedError(error) };
  }
}
