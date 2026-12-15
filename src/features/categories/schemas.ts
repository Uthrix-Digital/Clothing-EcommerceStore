import { z } from 'zod';
import { optionalTranslation } from '@/lib/validation';

// Lower-case letters, digits and single dashes: the ?category= value in
// /search URLs, so changing it changes the category's address.
export const CATEGORY_SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export const insertCategorySchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(60),
  nameSi: optionalTranslation(60),
  slug: z
    .string()
    .trim()
    .min(2, 'Slug must be at least 2 characters')
    .max(80)
    .regex(
      CATEGORY_SLUG_PATTERN,
      'Use lower-case letters, numbers and dashes, e.g. felt-toys'
    ),
  icon: z.string().nullable(),
  position: z.coerce.number().int().min(0, 'Position must be 0 or more'),
  isActive: z.boolean(),
});

export const updateCategorySchema = insertCategorySchema.extend({
  id: z.string().uuid('Invalid category'),
});

// A subcategory inside a main category. Its slug only has to be unique
// within that category: /search?category=<category>&sub=<slug>.
export const insertSubcategorySchema = z.object({
  categoryId: z.string().uuid('Invalid category'),
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(60),
  nameSi: optionalTranslation(60),
  slug: insertCategorySchema.shape.slug,
  position: z.coerce.number().int().min(0, 'Position must be 0 or more'),
  isActive: z.boolean(),
});

export const updateSubcategorySchema = insertSubcategorySchema.extend({
  id: z.string().uuid('Invalid subcategory'),
});
