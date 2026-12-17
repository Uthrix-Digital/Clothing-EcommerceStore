import { z } from 'zod';
import { currency, optionalTranslation } from '@/lib/validation';
import {
  productColorsSchema,
  productSizesSchema,
} from '@/features/products/options';
import { productVideosSchema } from '@/features/products/videos';

// Schema for inserting products. The colour, size and size chart lists are
// kept while their switch is off (so it can go back on); a switch that is on
// needs something to show.
const productFields = z.object({
  name: z.string().min(3, 'Name must be at least 3 characters'),
  slug: z.string().min(3, 'Slug must be at least 3 characters'),
  categoryId: z
    .string({ required_error: 'Choose a category' })
    .uuid('Choose a category'),
  // Optional; must belong to categoryId (checked by the actions)
  subcategoryId: z
    .string()
    .uuid('Choose a subcategory')
    .nullable()
    .default(null)
    .or(z.literal('').transform(() => null)),
  // The age ranges the product suits (any number)
  ageRangeIds: z.array(z.string().uuid()).default([]),
  brand: z.string().min(3, 'Brand must be at least 3 characters'),
  // Short plain text under the price; also listings, meta and JSON-LD
  description: z
    .string()
    .trim()
    .min(3, 'Short description must be at least 3 characters')
    .max(1000, 'Keep the short description under 1,000 characters'),
  // Rich text (HTML) for the Description tab; sanitized by the actions
  fullDescription: z
    .string()
    .max(100_000, 'The full description is too long')
    .default(''),
  stock: z.coerce.number(),
  images: z.array(z.string()).min(1, 'Product must have at least one image'),
  isFeatured: z.boolean(),
  banner: z.string().nullable(),
  price: currency,
  hasColors: z.boolean().default(false),
  colors: productColorsSchema.default([]),
  hasSizes: z.boolean().default(false),
  sizes: productSizesSchema.default([]),
  hasSizeChart: z.boolean().default(false),
  sizeChart: z.string().min(1).nullable().default(null),
  // Short clips shown in the gallery (optional)
  videos: productVideosSchema.default([]),
  // Sinhala twins for the /si store; empty = show the English
  nameSi: optionalTranslation(200),
  descriptionSi: optionalTranslation(1000),
  fullDescriptionSi: optionalTranslation(100_000),
});

export const insertProductSchema = productFields.superRefine(
  requireSwitchedOnOptions
);

function requireSwitchedOnOptions(
  product: z.infer<typeof productFields>,
  ctx: z.RefinementCtx
) {
  if (product.hasColors && product.colors.length === 0) {
    ctx.addIssue({
      code: 'custom',
      path: ['colors'],
      message: 'Add at least one colour, or switch colours off',
    });
  }
  if (product.hasSizes && product.sizes.length === 0) {
    ctx.addIssue({
      code: 'custom',
      path: ['sizes'],
      message: 'Add at least one size, or switch sizes off',
    });
  }
  if (product.hasSizeChart && !product.sizeChart) {
    ctx.addIssue({
      code: 'custom',
      path: ['sizeChart'],
      message: 'Upload the size chart, or switch it off',
    });
  }
}

// Schema for updating products
export const updateProductSchema = productFields
  .extend({ id: z.string().min(1, 'Id is required') })
  .superRefine(requireSwitchedOnOptions);
