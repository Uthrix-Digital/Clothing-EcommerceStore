import { z } from 'zod';
import type { ProductColor } from '@/features/products/options';
import { galleryImages } from '@/features/products/options';

// Short product video clips, shown as extra slides in the product gallery
// (after the first photo). Each clip is uploaded from the admin product form
// straight to object storage (it is too big for a server action), with a
// cover frame the browser grabs from the clip. Client-safe.

export const MAX_VIDEOS = 3;
// About 20 s of 720p MP4 is 3-8 MB; the cap leaves room for a longer clip
export const VIDEO_MAX_BYTES = 30 * 1024 * 1024;
export const VIDEO_MAX_SECONDS = 60;

// MP4 (H.264) plays everywhere; WebM is accepted but older iPhones skip it.
// QuickTime (.mov) is left out: Chrome and Android can't play most of them.
export const VIDEO_TYPES: Record<string, string> = {
  'video/mp4': 'mp4',
  'video/webm': 'webm',
};

export function videoExtension(contentType: string) {
  return VIDEO_TYPES[contentType];
}

// Checks the first bytes of a stored file against its declared type, so a
// file that only claims to be a video is refused.
export function looksLikeVideo(bytes: Uint8Array, contentType: string) {
  if (contentType === 'video/mp4') {
    // ISO base media: a box size, then "ftyp"
    return (
      bytes.length >= 8 && String.fromCharCode(...bytes.slice(4, 8)) === 'ftyp'
    );
  }
  if (contentType === 'video/webm') {
    // EBML header
    return (
      bytes.length >= 4 &&
      bytes[0] === 0x1a &&
      bytes[1] === 0x45 &&
      bytes[2] === 0xdf &&
      bytes[3] === 0xa3
    );
  }
  return false;
}

const PRODUCT_FILE = /^\/api\/files\/products\/[\w-]+\.\w+$/;

export const productVideoSchema = z.object({
  // /api/files/products/<uuid>.mp4
  url: z.string().regex(PRODUCT_FILE, 'Upload the video again'),
  // Cover frame (/api/files/products/<uuid>.jpg), shown until it plays
  poster: z.string().regex(PRODUCT_FILE, 'Upload the video again'),
  // Seconds, rounded (VideoObject duration)
  duration: z.number().int().min(0).max(VIDEO_MAX_SECONDS),
  width: z.number().int().positive().optional(),
  height: z.number().int().positive().optional(),
  // ISO date-time of the upload (VideoObject uploadDate)
  uploadedAt: z.string().datetime(),
});

export type ProductVideo = z.infer<typeof productVideoSchema>;

export const productVideosSchema = z
  .array(productVideoSchema)
  .max(MAX_VIDEOS, `${MAX_VIDEOS} videos at most`)
  .refine(
    (videos) => new Set(videos.map((v) => v.url)).size === videos.length,
    {
      message: 'That video is already added',
    }
  );

// Product.videos is a JSON column: read it defensively, dropping any entry
// that doesn't parse, so one bad row never breaks the product page.
export function parseProductVideos(value: unknown): ProductVideo[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((entry) => {
    const parsed = productVideoSchema.safeParse(entry);
    return parsed.success ? [parsed.data] : [];
  });
}

// Every file a product's videos hold (clip and cover), for storage cleanup
export function videoFileUrls(videos: unknown): string[] {
  return parseProductVideos(videos).flatMap((v) => [v.url, v.poster]);
}

// "PT1M5S" (ISO 8601 duration, for VideoObject)
export function isoDuration(seconds: number) {
  const s = Math.max(0, Math.round(seconds));
  const minutes = Math.floor(s / 60);
  const rest = s % 60;
  return `PT${minutes > 0 ? `${minutes}M` : ''}${rest > 0 || minutes === 0 ? `${rest}S` : ''}`;
}

// "0:18" for the thumbnail badge
export function clockDuration(seconds: number) {
  const s = Math.max(0, Math.round(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

export type GallerySlide =
  | { type: 'image'; src: string }
  | ({ type: 'video'; src: string } & ProductVideo);

// The product page gallery: the first photo (also the share and search
// image), then the videos, then the other photos and each colour's.
export function gallerySlides(
  images: string[],
  colors: ProductColor[],
  videos: ProductVideo[]
): GallerySlide[] {
  const photos: GallerySlide[] = galleryImages(images, colors).map((src) => ({
    type: 'image',
    src,
  }));
  const clips: GallerySlide[] = videos.map((video) => ({
    ...video,
    type: 'video',
    src: video.url,
  }));
  return [...photos.slice(0, 1), ...clips, ...photos.slice(1)];
}
