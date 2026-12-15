import type { Locale } from '@/i18n/locales';

// Text an admin may translate: the Sinhala twin when the shopper reads
// Sinhala and one was entered, else the English. Blank Sinhala counts as
// missing, so a half-filled form never shows an empty name.
export function localized(
  locale: Locale,
  en: string,
  si: string | null | undefined
): string {
  return locale === 'si' && si?.trim() ? si : en;
}

// Same for optional English text (banner descriptions, button labels)
export function localizedOptional(
  locale: Locale,
  en: string | null,
  si: string | null | undefined
): string | null {
  return locale === 'si' && si?.trim() ? si : en;
}

// Admin lists: which translatable fields of a row still lack Sinhala.
// `pairs` maps a field name to [english, sinhala]; empty English needs none.
export function missingSinhala(
  pairs: Record<string, [string | null | undefined, string | null | undefined]>
): string[] {
  return Object.entries(pairs)
    .filter(([, [en, si]]) => !!en?.trim() && !si?.trim())
    .map(([field]) => field);
}
