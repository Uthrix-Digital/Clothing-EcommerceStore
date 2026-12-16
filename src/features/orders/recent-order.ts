import 'server-only';

import { cookies } from 'next/headers';
import { z } from 'zod';
import { prisma } from '@/lib/db/prisma';

// The thank-you page has one fixed URL (/thank-you, a clean conversion URL
// for ad tracking), so the order it thanks for travels in a short-lived
// cookie set when the order is placed. A newer order replaces it.
const RECENT_ORDER_COOKIE = 'recent_order';
const RECENT_ORDER_MAX_AGE = 60 * 60; // 1 hour, in seconds

export async function setRecentOrder(orderId: string) {
  (await cookies()).set(RECENT_ORDER_COOKIE, orderId, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: RECENT_ORDER_MAX_AGE,
  });
}

// The order id from the cookie, or null when there is none or it isn't an
// order id. The caller must still check the order belongs to the visitor.
export async function getRecentOrderId(): Promise<string | null> {
  const value = (await cookies()).get(RECENT_ORDER_COOKIE)?.value;
  const parsed = z.string().uuid().safeParse(value);
  return parsed.success ? parsed.data : null;
}

// The order the thank-you page shows to `userId`: the one in the cookie when
// it is theirs, else their newest website order from the last hour (the
// cookie can be blocked or lost, e.g. a different browser tab in-app). Null
// when there is none, so the page says so.
export async function getRecentOrderIdForUser(
  userId: string
): Promise<string | null> {
  const cookieOrderId = await getRecentOrderId();
  if (cookieOrderId) {
    const owned = await prisma.order.findFirst({
      where: { id: cookieOrderId, userId },
      select: { id: true },
    });
    if (owned) return owned.id;
  }

  const latest = await prisma.order.findFirst({
    where: {
      userId,
      source: 'WEBSITE',
      createdAt: { gte: new Date(Date.now() - RECENT_ORDER_MAX_AGE * 1000) },
    },
    orderBy: { createdAt: 'desc' },
    select: { id: true },
  });
  return latest?.id ?? null;
}
