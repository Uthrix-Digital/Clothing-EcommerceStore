import { z } from 'zod';
import { contentText, parseTags } from '@/features/blog/content';
import { optionalTranslation } from '@/lib/validation';

// Lower-case letters, digits and single dashes: the post's address, /blog/slug
export const BLOG_SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export const insertBlogPostSchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, 'Title must be at least 3 characters')
    .max(150),
  slug: z
    .string()
    .trim()
    .min(3, 'Slug must be at least 3 characters')
    .max(120)
    .regex(
      BLOG_SLUG_PATTERN,
      'Use lower-case letters, numbers and dashes, e.g. toy-safety-tips'
    ),
  excerpt: z
    .string()
    .trim()
    .min(10, 'Summary must be at least 10 characters')
    .max(400, 'Keep the summary under 400 characters'),
  // Rich text (HTML); plain text is still accepted and becomes paragraphs.
  // Sanitized on save (service.ts) and again on render.
  content: z
    .string()
    .trim()
    .max(200_000, 'The post is too long')
    .refine(
      (content) => contentText(content).length >= 20,
      'Write at least a short paragraph'
    ),
  // The Sinhala version (/si/blog/slug). Optional: empty fields are saved as
  // null, and the Sinhala page goes live once its title and content are set.
  titleSi: optionalTranslation(150),
  excerptSi: optionalTranslation(400),
  contentSi: optionalTranslation(200_000),
  image: z.string().min(1, 'Add a cover image'),
  category: z
    .string()
    .trim()
    .min(2, 'Category must be at least 2 characters')
    .max(60),
  // Typed as one comma-separated line; saved as a list
  tags: z
    .string()
    .max(500)
    .transform(parseTags)
    .refine((tags) => tags.length <= 10, 'Use at most 10 tags')
    .refine(
      (tags) => tags.every((tag) => tag.length <= 40),
      'Keep each tag under 40 characters'
    ),
  publishedAt: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Pick a date')
    .refine((date) => !Number.isNaN(Date.parse(date)), 'Pick a valid date'),
  isPublished: z.boolean(),
});

// A draft sent by the daily writing task (POST /api/blog/drafts). It has no
// cover image yet and is never published on arrival: an admin adds the image
// and publishes it from /admin/blog. The date defaults to today.
export const blogDraftSchema = insertBlogPostSchema
  .omit({ image: true, isPublished: true, publishedAt: true })
  .extend({ publishedAt: insertBlogPostSchema.shape.publishedAt.optional() });

// A rewrite of an existing post sent by the writing task
// (PATCH /api/blog/posts/[slug]). Only the words change: the slug (the
// post's address), cover image, date and published state stay as they are.
// Fields left out keep their value; a Sinhala field sent as null or "" is
// cleared.
export const blogPostPatchSchema = insertBlogPostSchema
  .pick({
    title: true,
    excerpt: true,
    content: true,
    titleSi: true,
    excerptSi: true,
    contentSi: true,
    category: true,
    tags: true,
  })
  .partial()
  .refine((patch) => Object.keys(patch).length > 0, 'Send at least one field');

export const updateBlogPostSchema = insertBlogPostSchema.extend({
  id: z.string().uuid('Invalid post'),
});
