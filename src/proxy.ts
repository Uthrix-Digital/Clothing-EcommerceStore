import { NextResponse, type NextRequest } from 'next/server';
import createIntlMiddleware from 'next-intl/middleware';
import { getSessionCookie } from 'better-auth/cookies';
import { routing } from '@/i18n/routing';
import {
  DEFAULT_LOCALE,
  LOCALE_COOKIE,
  LOCALE_COOKIE_MAX_AGE,
  isLocale,
  localePath,
  splitLocalePath,
} from '@/i18n/locales';

// Optimistic checks only. This sees whether a session cookie exists, not
// whether it is valid; the real checks are the guards in lib/auth/guards.ts.
// Paths are matched without the language prefix (/si).
const protectedPaths = [
  /^\/shipping-address/,
  /^\/payment-method/,
  /^\/place-order/,
  /^\/user\//,
  /^\/order\//,
  /^\/thank-you/,
  /^\/watchlist/,
  /^\/admin/,
];

// Adds the /si prefix handling: rewrites English URLs to the [locale]
// segment, redirects /en/x to /x, and tells server code the locale.
const handleI18n = createIntlMiddleware(routing);

export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const isAdmin = pathname === '/admin' || pathname.startsWith('/admin/');
  const { locale, path } = isAdmin
    ? { locale: DEFAULT_LOCALE, path: pathname }
    : splitLocalePath(pathname);

  // Send obviously signed-out visitors to sign-in, then back here
  if (protectedPaths.some((p) => p.test(path)) && !getSessionCookie(request)) {
    const signIn = new URL(localePath(locale, '/sign-in'), request.url);
    signIn.searchParams.set('callbackUrl', pathname + search);
    return NextResponse.redirect(signIn);
  }

  // A shopper who picked Sinhala gets Sinhala pages when they follow an
  // English link. Only page loads: never server actions or other POSTs.
  const preferred = request.cookies.get(LOCALE_COOKIE)?.value;
  const isPrefixed = pathname !== path;
  if (
    !isAdmin &&
    !isPrefixed &&
    request.method === 'GET' &&
    isLocale(preferred) &&
    preferred !== DEFAULT_LOCALE
  ) {
    const url = request.nextUrl.clone();
    url.pathname = localePath(preferred, pathname);
    return NextResponse.redirect(url);
  }

  const response = isAdmin ? NextResponse.next() : handleI18n(request);

  // Visiting a Sinhala page remembers Sinhala (the switcher sets English)
  if (isPrefixed && preferred !== locale) {
    response.cookies.set(LOCALE_COOKIE, locale, {
      maxAge: LOCALE_COOKIE_MAX_AGE,
      sameSite: 'lax',
      path: '/',
    });
  }

  // Every visitor gets a guest cart id; the cart merges into the user's cart
  // on sign-in (lib/auth/hooks.ts)
  if (!request.cookies.get('sessionCartId')) {
    response.cookies.set('sessionCartId', crypto.randomUUID());
  }

  return response;
}

export const config = {
  // Skip API routes, Next internals and static files
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico|.*\\..*).*)'],
};
