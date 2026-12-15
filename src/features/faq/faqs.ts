import type { Locale } from '@/i18n/locales';
import en from '@/features/faq/content/en';
import si from '@/features/faq/content/si';

// `home` also shows the question on the home page ("About" section).
// `text` is the answer in plain words for FAQPage structured data.
export type Faq = {
  q: string;
  a: React.ReactNode;
  text: string;
  home?: boolean;
};

// The FAQ in the shopper's language. Both lists hold the same questions in
// the same order (features/faq/content/<locale>.tsx).
const FAQS: Record<Locale, Faq[]> = { en, si };

export function getFaqs(locale: Locale): Faq[] {
  return FAQS[locale];
}
