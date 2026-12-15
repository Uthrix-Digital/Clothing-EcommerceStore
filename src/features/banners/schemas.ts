import { z } from 'zod';
import { optionalTranslation } from '@/lib/validation';

// A banner link is a path in this store (/search?category=Toys) or a full
// http(s) URL. Empty means it isn't clickable.
export const bannerLink = z
  .string()
  .trim()
  .max(500)
  .refine(
    (value) =>
      value === '' ||
      (value.startsWith('/') && !value.startsWith('//')) ||
      /^https?:\/\/\S+$/i.test(value),
    'Use a store path like /search or a full https:// URL'
  )
  .transform((value) => value || null)
  .nullable();

export const insertHeroSlideSchema = z.object({
  title: z.string().trim().min(1, 'Title is required').max(120),
  titleSi: optionalTranslation(120),
  image: z.string().min(1, 'Upload a desktop image'),
  mobileImage: z.string().nullable(),
  link: bannerLink,
  position: z.coerce.number().int().min(0, 'Position must be 0 or more'),
  isActive: z.boolean(),
});

export const updateHeroSlideSchema = insertHeroSlideSchema.extend({
  id: z.string().uuid('Invalid slide'),
});

// "Recent photoshoots" gallery photo
export const insertGalleryPhotoSchema = z.object({
  image: z.string().min(1, 'Upload a photo'),
  alt: z.string().trim().min(1, 'Describe the photo').max(160),
  altSi: optionalTranslation(160),
  link: bannerLink,
  position: z.coerce.number().int().min(0, 'Position must be 0 or more'),
  isActive: z.boolean(),
});

export const updateGalleryPhotoSchema = insertGalleryPhotoSchema.extend({
  id: z.string().uuid('Invalid photo'),
});

export const FEATURED_BANNER_LAYOUTS = ['CLOUD', 'TEXT_RIGHT'] as const;

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .transform((value) => value || null)
    .nullable();

// Promo banner on the home page, under "Top picks"
export const insertFeaturedBannerSchema = z.object({
  title: z.string().trim().min(1, 'Title is required').max(80),
  description: optionalText(200),
  titleSi: optionalTranslation(80),
  descriptionSi: optionalTranslation(200),
  image: z.string().min(1, 'Upload an image'),
  layout: z.enum(FEATURED_BANNER_LAYOUTS),
  buttonLabel: optionalText(30),
  buttonLabelSi: optionalTranslation(30),
  link: bannerLink,
  position: z.coerce.number().int().min(0, 'Position must be 0 or more'),
  isActive: z.boolean(),
});

export const updateFeaturedBannerSchema = insertFeaturedBannerSchema.extend({
  id: z.string().uuid('Invalid banner'),
});
