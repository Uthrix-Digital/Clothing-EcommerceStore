import { z } from 'zod';
import { insertAgeRangeSchema } from '@/features/age-ranges/schemas';

export type AgeRangeInput = z.input<typeof insertAgeRangeSchema>;

// What the storefront needs to show and link an age range
export type StoreAgeRange = {
  id: string;
  label: string;
  unit: string;
  unitSi: string | null;
  slug: string;
  image: string | null;
};

// A choice on the product form
export type AgeRangeOption = {
  id: string;
  label: string;
  unit: string;
  isActive: boolean;
};
