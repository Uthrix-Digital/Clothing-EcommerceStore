import { z } from 'zod';
import { optionalTranslation } from '@/lib/validation';
import { CATEGORY_SLUG_PATTERN } from '@/features/categories/schemas';

// An age range for "Shop by age". The slug is the ?age= value in /search
// URLs, e.g. 0-2-years.
export const insertAgeRangeSchema = z.object({
  label: z.string().trim().min(1, 'Enter the ages, e.g. 0 - 2').max(20),
  unit: z.string().trim().max(20),
  unitSi: optionalTranslation(20),
  slug: z
    .string()
    .trim()
    .min(1, 'Slug is required')
    .max(40)
    .regex(
      CATEGORY_SLUG_PATTERN,
      'Use lower-case letters, numbers and dashes, e.g. 0-2-years'
    ),
  image: z.string().nullable(),
  position: z.coerce.number().int().min(0, 'Position must be 0 or more'),
  isActive: z.boolean(),
});

export const updateAgeRangeSchema = insertAgeRangeSchema.extend({
  id: z.string().uuid('Invalid age range'),
});
