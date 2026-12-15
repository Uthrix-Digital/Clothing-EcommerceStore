import { z } from 'zod';
import {
  insertCategorySchema,
  insertSubcategorySchema,
} from '@/features/categories/schemas';

export type CategoryInput = z.input<typeof insertCategorySchema>;
export type SubcategoryInput = z.input<typeof insertSubcategorySchema>;

// A subcategory the store lists under its category
export type StoreSubcategory = {
  id: string;
  name: string;
  nameSi: string | null;
  slug: string;
  productCount: number;
};

// What the storefront needs to list and link a category
export type StoreCategory = {
  id: string;
  name: string;
  nameSi: string | null;
  slug: string;
  icon: string | null;
  productCount: number;
  // Active ones with products, in position order
  subcategories: StoreSubcategory[];
};

// A choice in the product form's category picker, with its subcategories
// for the subcategory picker
export type CategoryOption = {
  id: string;
  name: string;
  isActive: boolean;
  subcategories: { id: string; name: string; isActive: boolean }[];
};
