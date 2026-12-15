import type { Locale } from '@/i18n/locales';
import { localized } from '@/i18n/localized';

type Named = { name: string; nameSi?: string | null };

type LocalizableProduct = Named & {
  description?: string;
  descriptionSi?: string | null;
  fullDescription?: string;
  fullDescriptionSi?: string | null;
  category?: Named;
  subcategory?: Named | null;
};

// A product as the shopper reads it: Sinhala name and descriptions (and its
// category's) on the Sinhala store where an admin entered them. Only display
// text changes: slugs, prices, options and ids stay as they are, and the bag
// still stores the English name (features/bag/actions.ts reads the product).
export function localizeProduct<T extends LocalizableProduct>(
  product: T,
  locale: Locale
): T {
  if (locale === 'en') return product;
  return {
    ...product,
    name: localized(locale, product.name, product.nameSi),
    ...(product.description !== undefined && {
      description: localized(
        locale,
        product.description,
        product.descriptionSi
      ),
    }),
    ...(product.fullDescription !== undefined && {
      // An English rich description beats an empty Sinhala one, but a
      // Sinhala short text alone does not replace the English long one
      fullDescription: localized(
        locale,
        product.fullDescription,
        product.fullDescriptionSi
      ),
    }),
    ...(product.category && {
      category: localizeNamed(product.category, locale),
    }),
    ...(product.subcategory && {
      subcategory: localizeNamed(product.subcategory, locale),
    }),
  };
}

export function localizeNamed<T extends Named>(item: T, locale: Locale): T {
  if (locale === 'en') return item;
  return { ...item, name: localized(locale, item.name, item.nameSi) };
}
