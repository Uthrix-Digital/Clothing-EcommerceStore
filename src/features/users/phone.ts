import 'server-only';

import { createHmac, randomInt, timingSafeEqual } from 'crypto';
import { prisma, type Tx } from '@/lib/db/prisma';
import { canSendSms, sendSms } from '@/lib/sms';
import { isSmsCapable } from '@/lib/phone';
import { siteConfig } from '@/config/site';
import { getTranslations } from 'next-intl/server';
import {
  DAY_MS,
  HOUR_MS,
  OTP_IDENTIFIER_PREFIX,
  OTP_LENGTH,
  OTP_RESEND_COOLDOWN_MS,
  OTP_TTL_MS,
  checkCanSend,
  checkCode,
  otpIdentifier,
  otpSendLogIdentifier,
  parseOtpRecord,
  type OtpRecord,
} from '@/features/users/phone-otp';

type Db = Tx | typeof prisma;

const SECRET =
  process.env.BETTER_AUTH_SECRET ?? process.env.NEXTAUTH_SECRET ?? '';

// Keyed with the auth secret and the user, so a leaked row can't be
// brute-forced offline and a code can't be replayed on another account
function hashCode(userId: string, code: string) {
  return createHmac('sha256', SECRET).update(`${userId}:${code}`).digest('hex');
}

function sameHash(a: string, b: string) {
  const x = Buffer.from(a, 'hex');
  const y = Buffer.from(b, 'hex');
  return x.length === y.length && timingSafeEqual(x, y);
}

/**
 * Save a user's phone number (E.164, or null to remove it). A different
 * number starts unverified and any pending code is dropped; the same number
 * keeps its verified state. Returns whether it changed.
 */
export async function setUserPhone(
  userId: string,
  phone: string | null,
  db: Db = prisma
): Promise<boolean> {
  const user = await db.user.findUniqueOrThrow({
    where: { id: userId },
    select: { phoneNumber: true },
  });
  if (user.phoneNumber === phone) return false;

  await db.user.update({
    where: { id: userId },
    data: { phoneNumber: phone, phoneNumberVerified: false },
  });
  await db.verification.deleteMany({
    where: { identifier: otpIdentifier(userId) },
  });
  return true;
}

export type SendCodeResult =
  | { success: true; message: string; retryAfter: number }
  | { success: false; message: string; retryAfter?: number };

/** Text a new code to the user's saved phone number */
export async function sendPhoneCode(userId: string): Promise<SendCodeResult> {
  const user = await prisma.user.findUniqueOrThrow({
    where: { id: userId },
    select: { phoneNumber: true, phoneNumberVerified: true },
  });
  const phone = user.phoneNumber;
  const t = await getTranslations('account.phone');

  // Refuse before logging a send, so it doesn't count towards the limits
  if (!canSendSms) {
    return {
      success: false,
      message: t('unavailable'),
    };
  }
  if (!phone) return { success: false, message: t('addFirst') };
  if (user.phoneNumberVerified) {
    return { success: false, message: t('alreadyVerified') };
  }
  if (!isSmsCapable(phone)) {
    return {
      success: false,
      message: t('mobileOnly'),
    };
  }

  const now = new Date();

  // Tidy up rows nobody will read again
  await prisma.verification.deleteMany({
    where: {
      identifier: { startsWith: OTP_IDENTIFIER_PREFIX },
      expiresAt: { lt: now },
    },
  });

  const [userSends, numberSends] = await Promise.all([
    prisma.verification.findMany({
      where: {
        identifier: { startsWith: otpSendLogIdentifier('') },
        value: userId,
        createdAt: { gte: new Date(now.getTime() - HOUR_MS) },
      },
      select: { createdAt: true },
      orderBy: { createdAt: 'asc' },
    }),
    prisma.verification.findMany({
      where: {
        identifier: otpSendLogIdentifier(phone),
        createdAt: { gte: new Date(now.getTime() - DAY_MS) },
      },
      select: { createdAt: true },
      orderBy: { createdAt: 'asc' },
    }),
  ]);

  const check = checkCanSend({
    now,
    lastSentAt: userSends.at(-1)?.createdAt ?? null,
    userSendsLastHour: userSends.map((s) => s.createdAt),
    numberSendsLastDay: numberSends.map((s) => s.createdAt),
  });
  if (!check.ok) {
    return {
      success: false,
      message: t(`send.${check.reason}`, { seconds: check.retryAfter }),
      retryAfter: check.retryAfter,
    };
  }

  const code = String(randomInt(0, 10 ** OTP_LENGTH)).padStart(OTP_LENGTH, '0');
  const record: OtpRecord = {
    hash: hashCode(userId, code),
    phone,
    attempts: 0,
  };

  // Log the send first: a failed SMS still counts towards the limits
  await prisma.$transaction([
    prisma.verification.deleteMany({
      where: { identifier: otpIdentifier(userId) },
    }),
    prisma.verification.create({
      data: {
        identifier: otpIdentifier(userId),
        value: JSON.stringify(record),
        expiresAt: new Date(now.getTime() + OTP_TTL_MS),
        createdAt: now,
      },
    }),
    prisma.verification.create({
      data: {
        identifier: otpSendLogIdentifier(phone),
        value: userId,
        expiresAt: new Date(now.getTime() + DAY_MS),
        createdAt: now,
      },
    }),
  ]);

  const minutes = Math.round(OTP_TTL_MS / 60000);
  await sendSms(
    phone,
    `${code} is your ${siteConfig.name} verification code. It expires in ${minutes} minutes. Don't share it with anyone.`
  );

  return {
    success: true,
    message: t('sent'),
    retryAfter: OTP_RESEND_COOLDOWN_MS / 1000,
  };
}

/** Check a code and mark the user's phone number verified */
export async function verifyPhoneCode(
  userId: string,
  code: string
): Promise<{ success: boolean; message: string }> {
  const now = new Date();
  const t = await getTranslations('account.phone');

  return prisma.$transaction(async (tx) => {
    const [user, row] = await Promise.all([
      tx.user.findUniqueOrThrow({
        where: { id: userId },
        select: { phoneNumber: true, phoneNumberVerified: true },
      }),
      tx.verification.findFirst({
        where: { identifier: otpIdentifier(userId) },
        orderBy: { createdAt: 'desc' },
      }),
    ]);

    if (user.phoneNumberVerified) {
      return { success: true, message: t('verified') };
    }

    const record = row ? parseOtpRecord(row.value) : null;
    const result = checkCode({
      record,
      expiresAt: row?.expiresAt ?? null,
      now,
      currentPhone: user.phoneNumber,
      codeMatches: record
        ? sameHash(hashCode(userId, code), record.hash)
        : false,
    });

    if (!result.ok) {
      if (row && result.discard) {
        await tx.verification.deleteMany({ where: { id: row.id } });
      } else if (row && record && result.reason === 'wrong') {
        // Only if no other request used the row meanwhile
        await tx.verification.updateMany({
          where: { id: row.id, value: row.value },
          data: {
            value: JSON.stringify({ ...record, attempts: record.attempts + 1 }),
          },
        });
      }
      return {
        success: false,
        message: t(`code.${result.reason}`, {
          count: result.attemptsLeft ?? 0,
        }),
      };
    }

    // Claim the code: a parallel request that already used it (or counted
    // a wrong guess on it) leaves nothing to claim
    const claimed = await tx.verification.deleteMany({
      where: { id: row!.id, value: row!.value },
    });
    if (claimed.count === 0) {
      return { success: false, message: t('tryAgain') };
    }

    await tx.user.update({
      where: { id: userId },
      data: { phoneNumberVerified: true },
    });
    return { success: true, message: t('verified') };
  });
}
