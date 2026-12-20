import { z } from 'zod';
import { BEST_SELLERS_LIMITS } from '@/features/best-sellers/constants';

const { maxProducts, salesDays, autoplaySeconds, title } = BEST_SELLERS_LIMITS;

// The best sellers rail's settings, edited on /admin/banners/best-sellers
export const bestSellersSettingsSchema = z.object({
  isActive: z.boolean(),
  title: z
    .string()
    .trim()
    .min(2, 'Give the section a title')
    .max(title.max, `Keep the title under ${title.max} characters`),
  autoFill: z.boolean(),
  maxProducts: z.coerce
    .number()
    .int('Use a whole number')
    .min(maxProducts.min, `Show at least ${maxProducts.min} products`)
    .max(maxProducts.max, `Show at most ${maxProducts.max} products`),
  salesDays: z.coerce
    .number()
    .int('Use a whole number')
    .min(salesDays.min, `Count at least ${salesDays.min} days of sales`)
    .max(salesDays.max, `Count at most ${salesDays.max} days of sales`),
  autoplaySeconds: z.coerce
    .number()
    .int('Use a whole number')
    .min(autoplaySeconds.min, `At least ${autoplaySeconds.min} seconds`)
    .max(autoplaySeconds.max, `At most ${autoplaySeconds.max} seconds`),
});

export const bestSellerPickIdSchema = z.string().uuid('Choose a product');
