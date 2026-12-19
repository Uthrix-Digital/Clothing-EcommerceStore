import { NextResponse, type NextRequest } from 'next/server';
import { getSessionCookie } from 'better-auth/cookies';

// Optimistic checks only. This sees whether a session cookie exists, not
// whether it is valid; the real checks are the guards in lib/auth/guards.ts.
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

export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  // Send obviously signed-out visitors to sign-in, then back here
  if (
    protectedPaths.some((p) => p.test(pathname)) &&
    !getSessionCookie(request)
  ) {
    const signIn = new URL('/sign-in', request.url);
    signIn.searchParams.set('callbackUrl', pathname + search);
    return NextResponse.redirect(signIn);
  }

  const response = NextResponse.next();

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
