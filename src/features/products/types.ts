import { z } from 'zod';
import { insertProductSchema } from '@/features/products/schemas';
import type { ProductColor } from '@/features/products/options';
import type { ProductVideo } from '@/features/products/videos';

// A product as pages pass it around. `colors` is the raw JSON column on
// listings (read it through productOptions), parsed where a page needs it.
// Listings don't load the age range tags.
export type Product = Omit<
  z.infer<typeof insertProductSchema>,
  'colors' | 'videos' | 'ageRangeIds'
> & {
  colors: unknown;
  videos: unknown;
  id: string;
  rating: string;
  numReviews: number;
  createdAt: Date;
};

// A product with its colours and videos parsed (admin form, product page)
// and its age range tags.
export type ProductWithColors = Product & {
  colors: ProductColor[];
  videos: ProductVideo[];
  ageRangeIds: string[];
};
