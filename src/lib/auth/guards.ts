import 'server-only';

import { cache } from 'react';
import { cookies, headers } from 'next/headers';
import { notFound, redirect } from 'next/navigation';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/db/prisma';
import { localizedRedirect } from '@/i18n/server';

// Data access layer for authorization. The proxy only does a quick
// cookie-present check; these guards are the real security boundary. Every
// server action and every page that reads user data calls one of them first.
//
// They stop execution by calling redirect()/notFound(), which work by
// throwing, so call them OUTSIDE any try/catch (formatError would otherwise
// swallow the redirect).

// The current session (or null), read from the database once per request.
// The Cookie header comes from cookies(), not the incoming request: after a
// server action rotates the session (password change), the re-render must
// use the new session cookie, not the revoked one the request arrived with.
export const getSession = cache(async () => {
  const requestHeaders = new Headers(await headers());
  requestHeaders.set('cookie', (await cookies()).toString());
  return auth.api.getSession({ headers: requestHeaders });
});

// Returns the signed-in user's id. Redirects to /sign-in when there is none,
// so callers never pass an undefined id into a Prisma `where`.
export async function requireUser() {
  const session = await getSession();
  const userId = session?.user?.id;

  if (!session || !userId) return localizedRedirect('/sign-in');

  return { session, userId };
}

// Redirects to /sign-in when signed out, and to /unauthorized unless the
// current user is an admin.
export async function requireAdmin() {
  const { session, userId } = await requireUser();

  if (session.user.role !== 'admin') return localizedRedirect('/unauthorized');

  return { session, userId };
}

// For the customer's order page: only the order's owner gets through. An admin
// opening someone else's order goes to the admin view of it instead. 404s for
// an unknown order id.
export async function requireOrderOwner(orderId: string) {
  const { session, userId } = await requireUser();

  const order = await prisma.order.findUnique({
    where: { id: orderId },
    select: { userId: true },
  });

  if (!order) notFound();

  if (order.userId !== userId) {
    if (session.user.role === 'admin') redirect(`/admin/orders/${orderId}`);
    return localizedRedirect('/unauthorized');
  }

  return { session, userId };
}
