import 'server-only';

import { createAuthMiddleware } from 'better-auth/api';
import { prisma } from '@/lib/db/prisma';
import { hashPassword, isLegacyHash } from './password';
import { copyFacebookAvatar } from './avatar';

// Runs after every Better Auth endpoint. When the endpoint created a session
// (email sign-in, Google callback, auto sign-in after email verification):
//  1. merge the guest cart into the user's cart;
//  2. on email sign-in, re-hash a legacy Auth.js password with scrypt;
//  3. after a Facebook sign-in, keep a copy of the profile photo (avatar.ts).
export const afterAuth = createAuthMiddleware(async (ctx) => {
  const newSession = ctx.context.newSession;
  if (!newSession) return;

  const userId = newSession.user.id;

  const sessionCartId = ctx.getCookie('sessionCartId');
  if (sessionCartId) await mergeGuestCart(sessionCartId, userId);

  const password = (ctx.body as { password?: unknown } | undefined)?.password;
  if (ctx.path === '/sign-in/email' && typeof password === 'string') {
    await upgradeLegacyHash(userId, password);
  }

  // Any social callback: copyFacebookAvatar acts only for Facebook users
  if (ctx.path.startsWith('/callback/')) {
    await copyFacebookAvatar(userId);
  }
});

// The guest cart (found by this browser's sessionCartId cookie) replaces the
// user's saved cart, but only when it has items: signing in with an empty
// guest cart must not wipe a cart the user filled on another device.
async function mergeGuestCart(sessionCartId: string, userId: string) {
  const guestCart = await prisma.cart.findFirst({ where: { sessionCartId } });
  if (!guestCart || guestCart.userId === userId) return;
  if (guestCart.items.length === 0) return;

  await prisma.$transaction([
    prisma.cart.deleteMany({ where: { userId } }),
    prisma.cart.update({ where: { id: guestCart.id }, data: { userId } }),
  ]);
}

async function upgradeLegacyHash(userId: string, password: string) {
  const account = await prisma.account.findFirst({
    where: { userId, providerId: 'credential' },
    select: { id: true, password: true },
  });
  if (!account?.password || !isLegacyHash(account.password)) return;

  await prisma.account.update({
    where: { id: account.id },
    data: { password: await hashPassword(password) },
  });
}
