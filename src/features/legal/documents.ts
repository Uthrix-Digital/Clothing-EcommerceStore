import type { Locale } from '@/i18n/locales';
import type { LegalDocument } from '@/features/legal/types';
import termsEn from '@/features/legal/content/terms/en';
import termsSi from '@/features/legal/content/terms/si';
import privacyEn from '@/features/legal/content/privacy/en';
import privacySi from '@/features/legal/content/privacy/si';

const DOCUMENTS = {
  terms: { en: termsEn, si: termsSi },
  privacy: { en: privacyEn, si: privacySi },
} satisfies Record<string, Record<Locale, LegalDocument>>;

export type LegalPageKind = keyof typeof DOCUMENTS;

export function getLegalDocument(
  kind: LegalPageKind,
  locale: Locale
): LegalDocument {
  return DOCUMENTS[kind][locale];
}
