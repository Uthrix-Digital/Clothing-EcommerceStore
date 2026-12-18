import 'server-only';

import { prisma } from '@/lib/db/prisma';
import { PAGE_SIZE } from '@/config/pagination';
import { Prisma } from '@prisma/client';
import { requireAdmin, requireUser } from '@/lib/auth/guards';
import { ShippingAddress } from '@/features/checkout/types';
import { isSocialProvider } from '@/features/auth/social';

// The signed-in user's profile for the account page, with how they can sign
// in (email/password, Google, Facebook)
export async function getMyAccount() {
  const { userId } = await requireUser();

  const user = await prisma.user.findUniqueOrThrow({
    where: { id: userId },
    select: {
      name: true,
      email: true,
      emailVerified: true,
      phoneNumber: true,
      phoneNumberVerified: true,
      image: true,
      role: true,
      address: true,
      createdAt: true,
      account: { select: { providerId: true, password: true } },
    },
  });

  const providers = user.account.map((a) => a.providerId);

  return {
    name: user.name,
    email: user.email,
    emailVerified: user.emailVerified,
    phoneNumber: user.phoneNumber,
    phoneNumberVerified: user.phoneNumberVerified,
    image: user.image,
    isAdmin: user.role === 'admin',
    address: user.address as ShippingAddress | null,
    createdAt: user.createdAt,
    hasPassword: user.account.some(
      (a) => a.providerId === 'credential' && !!a.password
    ),
    // Social sign-ins linked to the account
    socialProviders: providers.filter(isSocialProvider),
  };
}

// Get user by the ID
export async function getUserById(userId: string) {
  const user = await prisma.user.findFirst({
    where: { id: userId },
  });
  if (!user) throw new Error('User not found');
  return user;
}

// Get all the users
export async function getAllUsers({
  limit = PAGE_SIZE,
  page,
  query,
}: {
  limit?: number;
  page: number;
  query: string;
}) {
  await requireAdmin();

  const queryFilter: Prisma.UserWhereInput =
    query && query !== 'all'
      ? {
          name: {
            contains: query,
            mode: 'insensitive',
          } as Prisma.StringFilter,
        }
      : {};

  const data = await prisma.user.findMany({
    where: {
      ...queryFilter,
    },
    orderBy: { createdAt: 'desc' },
    take: limit,
    skip: (page - 1) * limit,
  });

  const dataCount = await prisma.user.count();

  return {
    data,
    totalPages: Math.ceil(dataCount / limit),
  };
}
