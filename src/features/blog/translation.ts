// Sinhala versions of blog posts. Client-safe: no server imports here.
//
// A post is written in English and may carry a Sinhala version (titleSi,
// excerptSi, contentSi). It has its own page, /si/blog/slug, with reciprocal
// hreflang, once the Sinhala title and content are both set; until then the
// Sinhala store shows the English post, whose canonical stays the English
// URL. A missing Sinhala summary falls back to the English one.
import { localized } from '@/i18n/localized';
import type { Locale } from '@/i18n/locales';

type SinhalaFields = {
  titleSi?: string | null;
  contentSi?: string | null;
};

export function hasSinhalaVersion(post: SinhalaFields) {
  return Boolean(post.titleSi?.trim() && post.contentSi?.trim());
}

// The language a post is shown in on a store page in `locale`
export function postLanguage(locale: Locale, post: SinhalaFields): Locale {
  return locale === 'si' && hasSinhalaVersion(post) ? 'si' : 'en';
}

// A post's list fields in the language it is shown in. `lang` says which:
// on the Sinhala store an untranslated post stays in English.
export function localizePostSummary<
  T extends {
    title: string;
    excerpt: string;
    titleSi?: string | null;
    excerptSi?: string | null;
    hasSinhala: boolean;
  },
>(locale: Locale, { titleSi, excerptSi, hasSinhala, ...post }: T) {
  const lang: Locale = locale === 'si' && hasSinhala ? 'si' : 'en';
  return {
    ...post,
    title: localized(lang, post.title, titleSi),
    excerpt: localized(lang, post.excerpt, excerptSi),
    lang,
    hasSinhala,
  };
}
