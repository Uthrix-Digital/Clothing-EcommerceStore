import { defineRouting } from 'next-intl/routing';
import { DEFAULT_LOCALE, LOCALES } from './locales';

// English keeps today's URLs (/product/x); Sinhala is /si/product/x.
// Detection is off: the browser language never redirects anyone (that
// confuses search engines and people sharing links). The shopper's own pick
// is remembered by proxy.ts with the LOCALE_COOKIE instead.
export const routing = defineRouting({
  locales: LOCALES,
  defaultLocale: DEFAULT_LOCALE,
  localePrefix: 'as-needed',
  localeDetection: false,
  localeCookie: false,
  // hreflang is written by pageAlternates() in each page's metadata, not as
  // Link headers
  alternateLinks: false,
});
