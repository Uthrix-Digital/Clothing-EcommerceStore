import 'server-only';

import { getLocale } from 'next-intl/server';
import { isLocale, type Locale } from '@/i18n/locales';
import { alternatesFor, openGraphFor } from '@/lib/metadata';

async function currentLocale(): Promise<Locale> {
  const locale = await getLocale();
  return isLocale(locale) ? locale : 'en';
}

// Canonical + reciprocal hreflang for the page being rendered, in its
// language (see alternatesFor in lib/metadata.ts)
export async function pageAlternates(
  path: string,
  options?: { englishOnly?: boolean }
) {
  return alternatesFor(path, await currentLocale(), options);
}

// Open Graph defaults with og:locale for the page being rendered
export async function localeOpenGraph() {
  return openGraphFor(await currentLocale());
}
