'use server';

import { prisma } from '@/lib/db/prisma';
import { formatError } from '@/lib/utils';
import { revalidatePath, updateTag } from 'next/cache';
import { CATEGORIES_CACHE_TAG } from '@/features/categories/constants';
import { AGE_RANGES_CACHE_TAG } from '@/features/age-ranges/constants';
import { after } from 'next/server';
import { notifyIndexNow } from '@/lib/indexnow';
import { allLocalePaths } from '@/i18n/locales';
import {
  insertProductSchema,
  updateProductSchema,
} from '@/features/products/schemas';
import { z } from 'zod';
import { requireAdmin } from '@/lib/auth/guards';
import { fileUrl, files, uploadPublicImage } from '@/lib/storage';
import { isRichTextEmpty, sanitizeRichText } from '@/lib/rich-text';
import {
  checkUploadedVideo,
  deleteUnusedProductImages,
  productImageUrls,
} from '@/features/products/service';
import {
  VIDEO_MAX_BYTES,
  VIDEO_TYPES,
  videoExtension,
} from '@/features/products/videos';
import { recordStockSet } from '@/features/products/stock';

// Upload a product image or banner to Neon Object Storage. Returns the
// app-relative URL to store in Product.images / Product.banner.
export async function uploadProductImage(formData: FormData) {
  await requireAdmin();

  try {
    const url = await uploadPublicImage(formData.get('file'), 'products/');
    return { success: true, message: 'Image uploaded', url };
  } catch (error) {
    return { success: false, message: formatError(error) };
  }
}

const videoUploadSchema = z.object({
  contentType: z
    .string()
    .refine((type) => type in VIDEO_TYPES, 'Videos must be MP4 or WebM'),
  size: z
    .number()
    .int()
    .positive('Choose a video to upload')
    .max(
      VIDEO_MAX_BYTES,
      `Videos must be ${VIDEO_MAX_BYTES / 1024 / 1024} MB or smaller`
    ),
});

// Product videos are too big for a server action, so the browser sends them
// straight to object storage. Step 1: a short-lived signed upload form for a
// new products/<uuid>.<ext> key; storage itself enforces the type and size.
export async function createProductVideoUpload(input: {
  contentType: string;
  size: number;
}) {
  await requireAdmin();

  try {
    const { contentType } = videoUploadSchema.parse(input);
    const key = `products/${crypto.randomUUID()}.${videoExtension(contentType)}`;
    const upload = await files.signedUploadUrl(key, {
      expiresIn: 15 * 60,
      contentType,
      maxSize: VIDEO_MAX_BYTES,
    });
    return {
      success: true,
      message: 'Ready to upload',
      url: fileUrl(key),
      upload,
    };
  } catch (error) {
    return { success: false, message: formatError(error) };
  }
}

// Step 2: once the browser has uploaded it, check the stored file really is
// a video of an allowed type and size (it is deleted otherwise). The clip is
// saved on the product with the rest of the form.
export async function confirmProductVideoUpload(url: string) {
  await requireAdmin();

  try {
    await checkUploadedVideo(z.string().parse(url));
    return { success: true, message: 'Video uploaded' };
  } catch (error) {
    return { success: false, message: formatError(error) };
  }
}

// Refresh the admin list and the storefront pages that show products, so a
// change made in admin is live in the store at once. Crawler files (sitemap,
// llms.txt) refresh too, and IndexNow tells Bing and others after the
// response is sent, so the admin never waits on it.
function revalidateProductPages(...slugs: string[]) {
  // Which categories and age ranges the store lists depends on their products
  updateTag(CATEGORIES_CACHE_TAG);
  updateTag(AGE_RANGES_CACHE_TAG);
  revalidatePath('/admin/products');
  revalidatePath('/sitemap.xml');
  revalidatePath('/llms.txt');
  revalidatePath('/llms-full.txt');
  // Store pages in every language (/x and /si/x)
  const storePaths = [
    '/',
    '/search',
    ...new Set(slugs.map((slug) => `/product/${slug}`)),
  ].flatMap(allLocalePaths);
  for (const path of storePaths) revalidatePath(path);
  after(() => notifyIndexNow(storePaths));
}

// The product's subcategory must sit in its category, and its age ranges
// must exist. Returns the age range ids without repeats.
async function checkGrouping(product: {
  categoryId: string;
  subcategoryId: string | null;
  ageRangeIds: string[];
}) {
  if (product.subcategoryId) {
    const subcategory = await prisma.subcategory.findFirst({
      where: { id: product.subcategoryId },
      select: { categoryId: true },
    });
    if (!subcategory || subcategory.categoryId !== product.categoryId) {
      throw new Error('Choose a subcategory of the selected category');
    }
  }

  const ageRangeIds = [...new Set(product.ageRangeIds)];
  if (ageRangeIds.length > 0) {
    const found = await prisma.ageRange.count({
      where: { id: { in: ageRangeIds } },
    });
    if (found !== ageRangeIds.length) {
      throw new Error('An age range no longer exists. Reload and try again.');
    }
  }
  return ageRangeIds;
}

// Delete a product
export async function deleteProduct(id: string) {
  await requireAdmin();

  try {
    const productExists = await prisma.product.findFirst({
      where: { id },
    });

    if (!productExists) throw new Error('Product not found');

    await prisma.product.delete({ where: { id } });
    await deleteUnusedProductImages(productImageUrls(productExists));

    revalidateProductPages(productExists.slug);

    return {
      success: true,
      message: 'Product deleted successfully',
    };
  } catch (error) {
    return { success: false, message: formatError(error) };
  }
}

// Create a product
export async function createProduct(data: z.infer<typeof insertProductSchema>) {
  const { userId } = await requireAdmin();

  try {
    const { ageRangeIds: ageRangeInput, ...product } =
      insertProductSchema.parse(data);
    const ageRangeIds = await checkGrouping({
      ...product,
      ageRangeIds: ageRangeInput,
    });
    await prisma.$transaction(async (tx) => {
      const created = await tx.product.create({
        data: {
          ...product,
          fullDescription: sanitizeRichText(product.fullDescription),
          // An editor left empty still sends '<p></p>': store null so the
          // Sinhala store falls back to the English
          fullDescriptionSi: isRichTextEmpty(product.fullDescriptionSi)
            ? null
            : sanitizeRichText(product.fullDescriptionSi!),
          ageRanges: {
            create: ageRangeIds.map((ageRangeId) => ({ ageRangeId })),
          },
        },
      });
      await recordStockSet(tx, created, 0, {
        reason: 'PRODUCT_CREATED',
        userId,
      });
    });

    revalidateProductPages(product.slug);

    return {
      success: true,
      message: 'Product created successfully',
    };
  } catch (error) {
    return { success: false, message: formatError(error) };
  }
}

// Update a product
export async function updateProduct(data: z.infer<typeof updateProductSchema>) {
  const { userId } = await requireAdmin();

  try {
    const { ageRangeIds: ageRangeInput, ...product } =
      updateProductSchema.parse(data);
    const productExists = await prisma.product.findFirst({
      where: { id: product.id },
    });

    if (!productExists) throw new Error('Product not found');
    const ageRangeIds = await checkGrouping({
      ...product,
      ageRangeIds: ageRangeInput,
    });

    // The stock field sets the count; the ledger records the difference
    await prisma.$transaction(async (tx) => {
      const before = await tx.product.findUniqueOrThrow({
        where: { id: product.id },
        select: { stock: true },
      });
      const updated = await tx.product.update({
        where: { id: product.id },
        data: {
          ...product,
          fullDescription: sanitizeRichText(product.fullDescription),
          // An editor left empty still sends '<p></p>': store null so the
          // Sinhala store falls back to the English
          fullDescriptionSi: isRichTextEmpty(product.fullDescriptionSi)
            ? null
            : sanitizeRichText(product.fullDescriptionSi!),
          // The ticked ranges replace the old ones
          ageRanges: {
            deleteMany: {},
            create: ageRangeIds.map((ageRangeId) => ({ ageRangeId })),
          },
        },
      });
      await recordStockSet(tx, updated, before.stock, {
        reason: 'ADJUSTMENT',
        userId,
      });
    });

    // Delete the stored files of images removed in this edit
    const kept = new Set(productImageUrls(product));
    await deleteUnusedProductImages(
      productImageUrls(productExists).filter((url) => !kept.has(url))
    );

    revalidateProductPages(productExists.slug, product.slug);

    return {
      success: true,
      message: 'Product updated successfully',
    };
  } catch (error) {
    return { success: false, message: formatError(error) };
  }
}
