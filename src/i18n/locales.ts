// The store's languages. Client-safe: no server imports here.
// English is the default and keeps today's URLs; Sinhala lives under /si.
export const LOCALES = ['en', 'si'] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = 'en';

// Cookie that remembers the shopper's pick (set by the language switcher and
// by visiting a /si page; read by proxy.ts).
export const LOCALE_COOKIE = 'NEXT_LOCALE';
export const LOCALE_COOKIE_MAX_AGE = 60 * 60 * 24 * 365;

// BCP 47 tags for <html lang>, hreflang and Intl formatting
export const LOCALE_TAGS: Record<Locale, string> = {
  en: 'en-LK',
  si: 'si-LK',
};

// Open Graph wants an underscore
export const OG_LOCALES: Record<Locale, string> = {
  en: 'en_LK',
  si: 'si_LK',
};

// Names shown in the language switcher, each in its own language
export const LOCALE_NAMES: Record<Locale, string> = {
  en: 'English',
  si: 'සිංහල',
};
export const LOCALE_SHORT_NAMES: Record<Locale, string> = {
  en: 'EN',
  si: 'සිං',
};

export function isLocale(value: unknown): value is Locale {
  return LOCALES.includes(value as Locale);
}

// The URL of `path` (a path without a locale, starting with "/") in a
// language: English unprefixed, Sinhala under /si.
export function localePath(locale: Locale, path: string) {
  if (locale === DEFAULT_LOCALE) return path;
  return path === '/' ? `/${locale}` : `/${locale}${path}`;
}

// Splits "/si/product/x" into { locale: 'si', path: '/product/x' }.
// Unprefixed paths are English (an /en prefix is accepted too; next-intl
// redirects it to the unprefixed URL).
export function splitLocalePath(pathname: string): {
  locale: Locale;
  path: string;
} {
  const [, first, ...rest] = pathname.split('/');
  if (isLocale(first)) {
    return { locale: first, path: `/${rest.join('/')}` };
  }
  return { locale: DEFAULT_LOCALE, path: pathname };
}

// A store path in every language (/x, /si/x): for revalidation and IndexNow
export function allLocalePaths(path: string) {
  return LOCALES.map((locale) => localePath(locale, path));
}
