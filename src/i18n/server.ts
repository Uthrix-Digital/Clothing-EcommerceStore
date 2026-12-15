import 'server-only';

import { getLocale } from 'next-intl/server';
import { getPathname, redirect } from './navigation';

// Server-side redirect that keeps the shopper's language:
// '/bag' → '/si/bag' on a Sinhala page. For pages, guards and server actions.
export async function localizedRedirect(href: string): Promise<never> {
  const locale = await getLocale();
  return redirect({ href, locale });
}

// The path of `href` in the current request's language, for URLs handed to
// other code (Better Auth email links, action results).
export async function localizedPath(href: string) {
  const locale = await getLocale();
  return getPathname({ href, locale });
}
