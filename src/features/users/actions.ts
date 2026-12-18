'use server';

import { getTranslations } from 'next-intl/server';
import { localizedError } from '@/i18n/errors';
import { isPaymentMethodAvailable } from '@/features/checkout/queries';
import {
  checkoutDetailsSchema,
  shippingAddressSchema,
  paymentMethodSchema,
} from '@/features/checkout/schemas';
import {
  accountDetailsSchema,
  phoneCodeSchema,
  updateUserSchema,
} from '@/features/users/schemas';
import {
  sendPhoneCode,
  setUserPhone,
  verifyPhoneCode,
  type SendCodeResult,
} from '@/features/users/phone';
import { prisma } from '@/lib/db/prisma';
import { deleteAvatarFile } from '@/lib/auth/avatar';
import { formatError } from '@/lib/utils';
import {
  CheckoutDetailsInput,
  ShippingAddress,
} from '@/features/checkout/types';
import { z } from 'zod';
import { revalidatePath } from 'next/cache';
import { cookies, headers } from 'next/headers';
import { localizedRedirect } from '@/i18n/server';
import { auth } from '@/lib/auth';
import { requireAdmin, requireUser } from '@/lib/auth/guards';
import { OPEN_ORDER_STATUSES } from '@/features/orders/status';
import { USER_ROLES } from '@/features/users/constants';

// Update the user's address
export async function updateUserAddress(data: ShippingAddress) {
  const { userId } = await requireUser();

  try {
    const address = shippingAddressSchema.parse(data);

    await prisma.user.update({
      where: { id: userId },
      data: { address },
    });

    revalidatePath('/user/profile');
    const t = await getTranslations('account.messages');
    return {
      success: true,
      message: t('addressSaved'),
    };
  } catch (error) {
    return { success: false, message: await localizedError(error) };
  }
}

// The shipping step: save the address and the phone number together. A new
// number starts unverified.
export async function updateCheckoutDetails(data: CheckoutDetailsInput) {
  const { userId } = await requireUser();

  try {
    const { phone, ...address } = checkoutDetailsSchema.parse(data);

    await prisma.$transaction(async (tx) => {
      await tx.user.update({ where: { id: userId }, data: { address } });
      await setUserPhone(userId, phone, tx);
    });

    revalidatePath('/user/profile');
    const t = await getTranslations('account.messages');
    return { success: true, message: t('deliverySaved') };
  } catch (error) {
    return { success: false, message: await localizedError(error) };
  }
}

// Text a verification code to the signed-in user's saved phone number
export async function requestPhoneCode(): Promise<SendCodeResult> {
  const { userId } = await requireUser();

  try {
    return await sendPhoneCode(userId);
  } catch (error) {
    return { success: false, message: await localizedError(error) };
  }
}

// Check the code the user typed and mark their phone number verified
export async function confirmPhoneCode(data: z.input<typeof phoneCodeSchema>) {
  const { userId } = await requireUser();

  try {
    const { code } = phoneCodeSchema.parse(data);
    const res = await verifyPhoneCode(userId, code);
    if (res.success) revalidatePath('/user/profile');
    return res;
  } catch (error) {
    return { success: false, message: await localizedError(error) };
  }
}

// Update user's payment method
export async function updateUserPaymentMethod(
  data: z.infer<typeof paymentMethodSchema>
) {
  const { userId } = await requireUser();

  try {
    const paymentMethod = paymentMethodSchema.parse(data);
    // Bank transfer is only offered while a bank account is active
    if (!(await isPaymentMethodAvailable(paymentMethod.type))) {
      const t = await getTranslations('account.messages');
      throw new Error(t('methodUnavailable'));
    }

    await prisma.user.update({
      where: { id: userId },
      data: { paymentMethod: paymentMethod.type },
    });

    const t = await getTranslations('account.messages');
    return {
      success: true,
      message: t('paymentSaved'),
    };
  } catch (error) {
    return { success: false, message: await localizedError(error) };
  }
}

// Update the user's account details (name and phone). A new phone number
// starts unverified.
export async function updateProfile(
  user: z.input<typeof accountDetailsSchema>
) {
  const { userId } = await requireUser();

  try {
    const { name, phone } = accountDetailsSchema.parse(user);

    const phoneChanged = await prisma.$transaction(async (tx) => {
      await tx.user.update({ where: { id: userId }, data: { name } });
      return setUserPhone(userId, phone, tx);
    });

    revalidatePath('/user/profile');
    const t = await getTranslations('account.messages');
    return {
      success: true,
      message:
        phoneChanged && phone ? t('profileUpdatedVerify') : t('profileUpdated'),
    };
  } catch (error) {
    return { success: false, message: await localizedError(error) };
  }
}

// Delete a user
export async function deleteUser(id: string) {
  const { userId } = await requireAdmin();

  try {
    if (id === userId) throw new Error('You cannot delete your own account');

    const { image } = await prisma.user.delete({
      where: { id },
      select: { image: true },
    });
    await deleteAvatarFile(image);

    revalidatePath('/admin/users');

    return {
      success: true,
      message: 'User deleted successfully',
    };
  } catch (error) {
    return {
      success: false,
      message: formatError(error),
    };
  }
}

// Update a user
export async function updateUser(user: z.infer<typeof updateUserSchema>) {
  const { userId } = await requireAdmin();

  try {
    const { id, name, role } = updateUserSchema.parse(user);

    if (!USER_ROLES.includes(role)) throw new Error('Invalid role');

    // An admin demoting themselves could lock every admin out
    if (id === userId && role !== 'admin') {
      throw new Error('You cannot change your own role');
    }

    await prisma.user.update({
      where: { id },
      data: { name, role },
    });

    revalidatePath('/admin/users');

    return {
      success: true,
      message: 'User updated successfully',
    };
  } catch (error) {
    return { success: false, message: formatError(error) };
  }
}

// Delete the signed-in user's own account. They confirm by typing their
// email. Refused while an order is still on its way, because the store needs
// it to deliver and collect the cash. Deleting cascades to the user's
// sessions, sign-in methods, bag, reviews and delivered orders.
export async function deleteMyAccount(
  prevState: unknown,
  formData: FormData
): Promise<{ success: boolean; message: string }> {
  const { session, userId } = await requireUser();

  try {
    const t = await getTranslations('account.messages');
    const confirmEmail = String(formData.get('confirmEmail') ?? '').trim();
    if (confirmEmail.toLowerCase() !== session.user.email.toLowerCase()) {
      throw new Error(t('confirmEmail'));
    }

    const openOrders = await prisma.order.count({
      where: { userId, status: { in: OPEN_ORDER_STATUSES } },
    });
    if (openOrders > 0) {
      throw new Error(t('openOrders', { count: openOrders }));
    }

    // Products whose ratings include this user's reviews
    const reviewed = await prisma.review.findMany({
      where: { userId },
      select: { productId: true },
    });

    // Ends this session and clears the auth cookie
    await auth.api.signOut({ headers: await headers() });

    const image = await prisma.$transaction(async (tx) => {
      const { image } = await tx.user.delete({
        where: { id: userId },
        select: { image: true },
      });

      for (const { productId } of reviewed) {
        const stats = await tx.review.aggregate({
          where: { productId },
          _avg: { rating: true },
          _count: true,
        });
        await tx.product.update({
          where: { id: productId },
          data: { rating: stats._avg.rating ?? 0, numReviews: stats._count },
        });
      }
      return image;
    });
    await deleteAvatarFile(image);
  } catch (error) {
    return { success: false, message: await localizedError(error) };
  }

  // Fresh guest bag for whoever uses this browser next
  (await cookies()).set('sessionCartId', crypto.randomUUID());
  return localizedRedirect('/');
}
