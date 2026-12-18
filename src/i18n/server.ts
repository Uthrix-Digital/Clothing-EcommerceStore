import 'server-only';

import { getLocale } from 'next-intl/server';
import { safeRedirectPath } from '@/lib/utils';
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

// A callbackUrl made safe to redirect to (same site), or the home page in the
// current request's language when there is none. A bare '/' would be the
// English home page, and a server redirect is not sent to the shopper's
// language by proxy.ts.
export async function localizedCallbackPath(url: string | null | undefined) {
  return safeRedirectPath(url, await localizedPath('/'));
}
