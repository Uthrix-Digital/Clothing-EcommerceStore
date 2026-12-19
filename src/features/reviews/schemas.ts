import { z } from 'zod';
import {
  DISPLAY_NAME_MAX,
  FEATURED_QUOTE_MAX,
} from '@/features/reviews/constants';

// Schema to insert reviews
export const insertReviewSchema = z.object({
  title: z.string().min(3, 'Title must be at least 3 characters'),
  description: z.string().min(3, 'Description must be at least 3 characters'),
  productId: z.string().min(1, 'Product is required'),
  userId: z.string().min(1, 'User is required'),
  rating: z.coerce
    .number()
    .int()
    .min(1, 'Choose a rating from 1 to 5')
    .max(5, 'Choose a rating from 1 to 5'),
});

// Optional text: blank means "use the default" and is stored as null
const optionalText = (max: number, label: string) =>
  z
    .string()
    .trim()
    .max(max, `${label} must be at most ${max} characters`)
    .transform((value) => value || null)
    .nullable();

// Admin edit on /admin/reviews/[id]: tidy the customer's text and choose how
// the review shows on the home page. Rating, author and product stay as the
// customer left them, so product ratings stay honest.
export const updateReviewSchema = z.object({
  id: z.string().uuid('Invalid review'),
  title: insertReviewSchema.shape.title.trim().max(120),
  description: insertReviewSchema.shape.description.trim().max(2000),
  isFeatured: z.boolean(),
  featuredPosition: z.coerce
    .number()
    .int()
    .min(0, 'Position must be 0 or more'),
  featuredQuote: optionalText(FEATURED_QUOTE_MAX, 'Home page quote'),
  displayName: optionalText(DISPLAY_NAME_MAX, 'Display name'),
});
