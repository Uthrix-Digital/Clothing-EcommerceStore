import type { Metadata } from 'next';
import { siteConfig } from '@/config/site';
import {
  LOCALES,
  LOCALE_TAGS,
  OG_LOCALES,
  isLocale,
  localePath,
  type Locale,
} from '@/i18n/locales';

// Open Graph fields every page shares. A page that sets its own `openGraph`
// replaces the parent's object (Next merges metadata one level deep), so
// spread this in first. og:title / og:description fall back to the page's
// title and description, so pages only set them to say something different.
export const baseOpenGraph = {
  siteName: siteConfig.name,
  locale: 'en_LK',
  type: 'website',
} satisfies NonNullable<Metadata['openGraph']>;

// Pages that are personal, transactional or just a filtered view: keep them
// out of search results.
export const noIndex = {
  index: false,
  follow: false,
} satisfies Metadata['robots'];

// Meta descriptions are cut at about 160 characters; cut on a word.
export function toMetaDescription(text: string, max = 160) {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max - 1);
  return `${cut.slice(0, cut.lastIndexOf(' ')) || cut}…`;
}

// Listing pages beyond the first: kept out of results but still followed, so
// crawlers reach the products they link to.
export const noIndexFollow = {
  index: false,
  follow: true,
} satisfies Metadata['robots'];

// Only the production deployment may be indexed: preview (dev.) and local
// copies of the store would compete with it in search results. robots.txt
// and the root layout's robots meta both follow this.
export const isIndexableDeploy =
  (process.env.VERCEL_ENV ?? process.env.NEXT_PUBLIC_VERCEL_ENV) ===
  'production';

// Absolute URL on this site, for sitemaps, JSON-LD and llms.txt
export function absoluteUrl(path: string) {
  return new URL(path, siteConfig.url).toString();
}

// hreflang links for a store path: every language version (en-LK at the
// unprefixed path, si-LK under /si) plus x-default (English). The same set on
// every version, so the links are reciprocal.
export function languageAlternates(path: string) {
  return Object.fromEntries([
    ...LOCALES.map((locale) => [LOCALE_TAGS[locale], localePath(locale, path)]),
    ['x-default', path],
  ]) as Record<string, string>;
}

// A page's canonical URL (its own language version) plus hreflang links.
// `englishOnly` pages (blog posts without a Sinhala version) point every
// version's canonical at the English URL and list only that. Pages call it
// through pageAlternates() in src/i18n/metadata.ts, which knows the locale.
export function alternatesFor(
  path: string,
  locale: string,
  { englishOnly = false }: { englishOnly?: boolean } = {}
) {
  if (englishOnly) {
    return {
      canonical: path,
      languages: { [LOCALE_TAGS.en]: path, 'x-default': path },
    } satisfies Metadata['alternates'];
  }
  return {
    canonical: localePath(isLocale(locale) ? locale : 'en', path),
    languages: languageAlternates(path),
  } satisfies Metadata['alternates'];
}

// baseOpenGraph in a language (og:locale + og:locale:alternate)
export function openGraphFor(locale: Locale) {
  return {
    ...baseOpenGraph,
    locale: OG_LOCALES[locale],
    alternateLocale: LOCALES.filter((l) => l !== locale).map(
      (l) => OG_LOCALES[l]
    ),
  } satisfies NonNullable<Metadata['openGraph']>;
}
