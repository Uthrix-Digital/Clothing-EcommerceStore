import { z } from 'zod';
import { bestSellersSettingsSchema } from '@/features/best-sellers/schemas';
import type { RailProduct } from '@/features/products/types';

export type BestSellersSettings = z.infer<typeof bestSellersSettingsSchema>;

// Why a product is on the rail: an admin pinned it, it sold the most in
// the sales window, or it fills the rail (featured, then best rated)
export type RailSource = 'picked' | 'sold' | 'top-up';

export type RailEntry = RailProduct & {
  source: RailSource;
  // Units sold in paid or delivered orders within the sales window
  unitsSold: number;
};

// What the home page renders
export type BestSellersRail = {
  title: string;
  autoplayMs: number;
  products: RailEntry[];
};

// A pinned product as the admin page lists it
export type BestSellerPickRow = {
  id: string;
  position: number;
  isActive: boolean;
  product: {
    id: string;
    name: string;
    slug: string;
    image: string | null;
    hasCutout: boolean;
    stock: number;
  };
};
