import { beforeEach, describe, expect, it, jest } from '@jest/globals';

// The guards' dependencies are mocked: Better Auth (ESM, needs env and a
// database), Prisma, next/headers (needs a request) and next/navigation,
// whose redirect()/notFound() throw in Next too. Here they throw a
// recognizable error instead.
jest.mock('server-only', () => ({}));

const mockAuth = jest.fn<() => Promise<unknown>>();
jest.mock('@/lib/auth', () => ({
  auth: { api: { getSession: () => mockAuth() } },
}));
jest.mock('next/headers', () => ({
  headers: async () => new Headers(),
  cookies: async () => ({ toString: (): string => '' }),
}));

const mockFindUnique = jest.fn<() => Promise<unknown>>();
jest.mock('@/lib/db/prisma', () => ({
  prisma: { order: { findUnique: () => mockFindUnique() } },
}));

jest.mock('next/navigation', () => ({
  redirect: (url: string) => {
    throw new Error(`REDIRECT ${url}`);
  },
  notFound: () => {
    throw new Error('NOT_FOUND');
  },
}));

// Store redirects keep the shopper's language; here they are plain paths
jest.mock('@/i18n/server', () => ({
  localizedRedirect: (href: string) => {
    throw new Error(`REDIRECT ${href}`);
  },
}));

import {
  requireAdmin,
  requireOrderOwner,
  requireUser,
} from '@/lib/auth/guards';

const userSession = { user: { id: 'user-1', role: 'user' } };
const adminSession = { user: { id: 'admin-1', role: 'admin' } };

beforeEach(() => {
  mockAuth.mockReset();
  mockFindUnique.mockReset();
});

describe('requireUser', () => {
  it('redirects to sign-in when signed out', async () => {
    mockAuth.mockResolvedValue(null);
    await expect(requireUser()).rejects.toThrow('REDIRECT /sign-in');
  });

  it('redirects when the session has no user id', async () => {
    mockAuth.mockResolvedValue({ user: { role: 'user' } });
    await expect(requireUser()).rejects.toThrow('REDIRECT /sign-in');
  });

  it('returns the user id from the session', async () => {
    mockAuth.mockResolvedValue(userSession);
    await expect(requireUser()).resolves.toMatchObject({ userId: 'user-1' });
  });
});

describe('requireAdmin', () => {
  it('redirects to sign-in when signed out', async () => {
    mockAuth.mockResolvedValue(null);
    await expect(requireAdmin()).rejects.toThrow('REDIRECT /sign-in');
  });

  it('redirects non-admins to /unauthorized', async () => {
    mockAuth.mockResolvedValue(userSession);
    await expect(requireAdmin()).rejects.toThrow('REDIRECT /unauthorized');
  });

  it('lets admins through', async () => {
    mockAuth.mockResolvedValue(adminSession);
    await expect(requireAdmin()).resolves.toMatchObject({
      userId: 'admin-1',
    });
  });
});

describe('requireOrderOwner', () => {
  it('never queries the order when signed out', async () => {
    mockAuth.mockResolvedValue(null);
    await expect(requireOrderOwner('order-1')).rejects.toThrow(
      'REDIRECT /sign-in'
    );
    expect(mockFindUnique).not.toHaveBeenCalled();
  });

  it('404s for an unknown order', async () => {
    mockAuth.mockResolvedValue(userSession);
    mockFindUnique.mockResolvedValue(null);
    await expect(requireOrderOwner('order-1')).rejects.toThrow('NOT_FOUND');
  });

  it("blocks another user's order", async () => {
    mockAuth.mockResolvedValue(userSession);
    mockFindUnique.mockResolvedValue({ userId: 'someone-else' });
    await expect(requireOrderOwner('order-1')).rejects.toThrow(
      'REDIRECT /unauthorized'
    );
  });

  it('allows the owner', async () => {
    mockAuth.mockResolvedValue(userSession);
    mockFindUnique.mockResolvedValue({ userId: 'user-1' });
    await expect(requireOrderOwner('order-1')).resolves.toMatchObject({
      userId: 'user-1',
    });
  });

  it("sends an admin to the admin view of someone else's order", async () => {
    mockAuth.mockResolvedValue(adminSession);
    mockFindUnique.mockResolvedValue({ userId: 'someone-else' });
    await expect(requireOrderOwner('order-1')).rejects.toThrow(
      'REDIRECT /admin/orders/order-1'
    );
  });

  it('lets an admin see their own order as a customer', async () => {
    mockAuth.mockResolvedValue(adminSession);
    mockFindUnique.mockResolvedValue({ userId: 'admin-1' });
    await expect(requireOrderOwner('order-1')).resolves.toMatchObject({
      userId: 'admin-1',
    });
  });
});
