import { z } from 'zod';
import { insertProductSchema } from '@/features/products/schemas';
import type { ProductColor, ProductOptions } from '@/features/products/options';
import type { ProductVideo } from '@/features/products/videos';

// A product as pages pass it around. `colors` is the raw JSON column on
// listings (read it through productOptions), parsed where a page needs it.
export type Product = Omit<
  z.infer<typeof insertProductSchema>,
  'colors' | 'videos'
> & {
  colors: unknown;
  videos: unknown;
  id: string;
  rating: string;
  numReviews: number;
  createdAt: Date;
};

// A product with its colours and videos parsed (admin form, product page)
export type ProductWithColors = Product & {
  colors: ProductColor[];
  videos: ProductVideo[];
};

// A product on the home page's "The best sellers" hanging rail
// (getBestSellers): only what the rail and its quick view show
export type RailProduct = {
  id: string;
  slug: string;
  name: string;
  brand: string;
  category: string;
  price: string;
  stock: number;
  description: string;
  // First photo: the bag line's image, and the rail's card when there is
  // no cut-out
  image: string;
  // Transparent cut-out (Product.railImage), hook at the top, hung on the rod
  cutout: string | null;
  options: ProductOptions;
};
