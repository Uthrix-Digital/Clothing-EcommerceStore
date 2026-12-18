import 'server-only';

import { Files } from 'files-sdk';
import { neon } from 'files-sdk/neon';

// Neon Object Storage. The bucket is declared in neon.ts and is private; the
// adapter reads AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY, AWS_ENDPOINT_URL_S3
// and AWS_REGION, which `neon deploy` / `neon env pull` write into .env.
// Buckets branch with the database, so each Neon branch has its own files.
export const BUCKET = 'uploads';

export const files = new Files({ adapter: neon({ bucket: BUCKET }) });

// Files are served by app/api/files/[...key]/route.ts. The database stores
// this app-relative path (not a bucket URL), so it works on every branch and
// in emails (lib/email/purchase-receipt.tsx prefixes the site URL).
export const FILES_ROUTE = '/api/files';

// Only keys under these prefixes are served publicly by the route. Anything
// else in the bucket (e.g. future private documents) stays private.
export const PUBLIC_PREFIXES = [
  'products/',
  'banners/',
  'categories/',
  'blog/',
  'age-ranges/',
  // Copies of Facebook profile photos (lib/auth/avatar.ts)
  'avatars/',
] as const;

// Bank transfer slips (features/orders/payment-slips.ts). Private: they hold
// customers' bank details, so they are NOT in PUBLIC_PREFIXES and are only
// served by app/api/orders/[id]/payment-slip after an owner/admin check.
export const PAYMENT_SLIP_PREFIX = 'payment-slips/';

export function fileUrl(key: string) {
  return `${FILES_ROUTE}/${key}`;
}

// The bucket key behind an app file URL, or null for anything else
// (local /images/... paths, legacy UploadThing URLs).
export function keyFromFileUrl(url: string) {
  const prefix = `${FILES_ROUTE}/`;
  if (!url.startsWith(prefix)) return null;
  const key = url.slice(prefix.length);
  return isPublicKey(key) ? key : null;
}

// Link previews (WhatsApp, Facebook, X) use a light 1200×630 JPEG made from a
// stored image by app/api/share-image/[...key]: product photos are often
// large PNGs, and WhatsApp shows no picture for an image over ~600 KB.
// Images that aren't in the bucket are returned unchanged.
export const SHARE_IMAGE_ROUTE = '/api/share-image';
export const SHARE_IMAGE_SIZE = { width: 1200, height: 630 } as const;

export function shareImageUrl(src: string) {
  const key = keyFromFileUrl(src);
  return key ? `${SHARE_IMAGE_ROUTE}/${key}` : src;
}

export function isPublicKey(key: string) {
  return (
    PUBLIC_PREFIXES.some((prefix) => key.startsWith(prefix)) &&
    !key.split('/').some((part) => part === '' || part === '.' || part === '..')
  );
}

export const IMAGE_MAX_BYTES = 4 * 1024 * 1024;

// SVG is left out on purpose: it can carry scripts.
const IMAGE_TYPES: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/gif': 'gif',
  'image/avif': 'avif',
};

export function imageExtension(contentType: string) {
  return IMAGE_TYPES[contentType];
}

// Keys never change once written (new upload → new key), so files can be
// cached forever by browsers, the CDN and next/image.
export const IMMUTABLE_CACHE = 'public, max-age=31536000, immutable';

// Validates an uploaded image and stores it under `<prefix>/<uuid>.<ext>`.
// Returns the app URL to save in the database. Throws a readable message.
export async function uploadPublicImage(
  file: FormDataEntryValue | null,
  prefix: (typeof PUBLIC_PREFIXES)[number]
) {
  if (!(file instanceof File) || file.size === 0) {
    throw new Error('Choose an image to upload');
  }

  const extension = imageExtension(file.type);
  if (!extension) {
    throw new Error('Images must be JPEG, PNG, WebP, GIF or AVIF');
  }
  if (file.size > IMAGE_MAX_BYTES) {
    throw new Error('Images must be 4 MB or smaller');
  }

  const key = `${prefix}${crypto.randomUUID()}.${extension}`;
  await files.upload(key, file, {
    contentType: file.type,
    cacheControl: IMMUTABLE_CACHE,
  });

  return fileUrl(key);
}
