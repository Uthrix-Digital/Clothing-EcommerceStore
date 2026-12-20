import 'server-only';

import { prisma } from '@/lib/db/prisma';
import { FilesError } from 'files-sdk';
import { files, keyFromFileUrl } from '@/lib/storage';
import { colorImageUrls } from '@/features/products/options';
import {
  looksLikeVideo,
  VIDEO_MAX_BYTES,
  videoExtension,
  videoFileUrls,
} from '@/features/products/videos';

// Deletes the stored files behind image (and video) URLs that no product or
// order uses any more. Orders keep their own copy of the image URL (OrderItem.image), so
// an image removed from a product stays while an order still shows it.
// Cleanup never fails the caller: a leftover file only costs storage.
export async function deleteUnusedProductImages(urls: string[]) {
  const candidates = [...new Set(urls)].filter((url) => keyFromFileUrl(url));
  if (candidates.length === 0) return;

  try {
    const [products, colorImages, orderItems] = await Promise.all([
      prisma.product.findMany({
        where: {
          OR: [
            { images: { hasSome: candidates } },
            { banner: { in: candidates } },
            { railImage: { in: candidates } },
            { sizeChart: { in: candidates } },
          ],
        },
        select: {
          images: true,
          banner: true,
          railImage: true,
          sizeChart: true,
        },
      }),
      // Photos inside a colour live in the colors JSON column, video clips
      // and their covers in the videos one
      prisma.$queryRaw<{ url: string }[]>`
        SELECT img AS url
        FROM "Product" p,
          jsonb_array_elements(
            CASE WHEN jsonb_typeof(p.colors) = 'array' THEN p.colors
            ELSE '[]'::jsonb END
          ) c,
          jsonb_array_elements_text(
            CASE WHEN jsonb_typeof(c->'images') = 'array' THEN c->'images'
            ELSE '[]'::jsonb END
          ) img
        WHERE img = ANY(${candidates})
        UNION
        SELECT f AS url
        FROM "Product" p,
          jsonb_array_elements(
            CASE WHEN jsonb_typeof(p.videos) = 'array' THEN p.videos
            ELSE '[]'::jsonb END
          ) v,
          LATERAL (VALUES (v->>'url'), (v->>'poster')) AS files(f)
        WHERE f = ANY(${candidates})`,
      prisma.orderItem.findMany({
        where: { image: { in: candidates } },
        select: { image: true },
      }),
    ]);

    const inUse = new Set<string>([
      ...products.flatMap((p) => [
        ...p.images,
        p.banner ?? '',
        p.railImage ?? '',
        p.sizeChart ?? '',
      ]),
      ...colorImages.map((row) => row.url),
      ...orderItems.map((item) => item.image),
    ]);

    const keys = candidates
      .filter((url) => !inUse.has(url))
      .map((url) => keyFromFileUrl(url)!);

    if (keys.length > 0) await files.delete(keys);
  } catch (error) {
    console.error('Failed to delete unused product images', error);
  }
}

// Every stored file URL a product holds: gallery, banner, rail cut-out,
// colour photos, size chart (kept while their switch is off, so they count
// too) and video clips with their covers.
export function productImageUrls(product: {
  images: string[];
  banner: string | null;
  railImage?: string | null;
  colors?: unknown;
  sizeChart?: string | null;
  videos?: unknown;
}) {
  return [
    ...product.images,
    ...(product.banner ? [product.banner] : []),
    ...(product.railImage ? [product.railImage] : []),
    ...colorImageUrls(product.colors),
    ...(product.sizeChart ? [product.sizeChart] : []),
    ...videoFileUrls(product.videos),
  ];
}

// Checks a clip the browser uploaded straight to storage
// (createProductVideoUpload): a products/ video of an allowed type and size
// whose first bytes really are that video. A file that fails is deleted.
export async function checkUploadedVideo(url: string) {
  const key = keyFromFileUrl(url);
  if (!key?.startsWith('products/')) throw new Error('Upload the video again');

  let info;
  try {
    info = await files.head(key);
  } catch (error) {
    if (error instanceof FilesError && error.code === 'NotFound') {
      throw new Error('The upload did not finish. Try again.');
    }
    throw error;
  }

  const extension = videoExtension(info.contentType);
  const head = await files.download(key, { range: { start: 0, end: 11 } });
  const bytes = new Uint8Array(await head.arrayBuffer());
  const ok =
    !!extension &&
    key.endsWith(`.${extension}`) &&
    info.size > 0 &&
    info.size <= VIDEO_MAX_BYTES &&
    looksLikeVideo(bytes, info.contentType);

  if (!ok) {
    await files.delete(key).catch(() => {});
    throw new Error('That file is not an MP4 or WebM video');
  }
}
