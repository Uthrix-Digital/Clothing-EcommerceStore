import { z } from 'zod';
import { insertProductSchema } from '@/features/products/schemas';

// Every option starts switched off: the product sells as a single item
export const productDefaultValues = {
  name: '',
  slug: '',
  categoryId: '',
  subcategoryId: null,
  images: [],
  brand: '',
  description: '',
  fullDescription: '',
  price: '0',
  stock: 0,
  isFeatured: false,
  banner: null,
  railImage: null,
  hasColors: false,
  colors: [],
  hasSizes: false,
  sizes: [],
  hasSizeChart: false,
  sizeChart: null,
  videos: [],
} satisfies z.input<typeof insertProductSchema>;
