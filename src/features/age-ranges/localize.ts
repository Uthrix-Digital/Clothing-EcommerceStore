import type { Locale } from '@/i18n/locales';
import { localized } from '@/i18n/localized';

// The unit ("Years" → "අවුරුදු") in the shopper's language; the label is
// numbers and stays as it is
export function localizeAgeRange<T extends { unit: string; unitSi?: string | null }>(
  range: T,
  locale: Locale
): T {
  if (locale === 'en') return range;
  return { ...range, unit: localized(locale, range.unit, range.unitSi) };
}
