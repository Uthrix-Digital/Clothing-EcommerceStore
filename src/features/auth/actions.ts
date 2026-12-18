'use server';

import { cookies, headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { isAPIError } from 'better-auth/api';
import { revalidatePath } from 'next/cache';
import {
  changePasswordSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  setPasswordSchema,
  signInFormSchema,
  signUpFormSchema,
} from '@/features/auth/schemas';
import { auth, enabledSocialProviders } from '@/lib/auth';
import { isSocialProvider } from '@/features/auth/social';
import { requireUser } from '@/lib/auth/guards';
import { prisma } from '@/lib/db/prisma';
import { getTranslations } from 'next-intl/server';
import { localizedError } from '@/i18n/errors';
import {
  localizedCallbackPath,
  localizedPath,
  localizedRedirect,
} from '@/i18n/server';

type FormState = { success: boolean; message: string };
type SignUpState = FormState & { emailTaken?: boolean };

// Better Auth error codes these forms can hit (auth.errors.<code>)
const AUTH_ERROR_CODES = [
  'INVALID_EMAIL_OR_PASSWORD',
  'EMAIL_NOT_VERIFIED',
  'PASSWORD_TOO_SHORT',
  'PASSWORD_TOO_LONG',
  'INVALID_TOKEN',
  'INVALID_PASSWORD',
  'CREDENTIAL_ACCOUNT_NOT_FOUND',
  'SESSION_EXPIRED',
  'SESSION_NOT_FRESH',
] as const;
type AuthErrorCode = (typeof AUTH_ERROR_CODES)[number];

const isAuthErrorCode = (code: unknown): code is AuthErrorCode =>
  AUTH_ERROR_CODES.includes(code as AuthErrorCode);

async function authErrorMessage(error: unknown) {
  if (isAPIError(error)) {
    const t = await getTranslations('auth.errors');
    const code = error.body?.code;
    if (isAuthErrorCode(code)) return t(code);
    if (error.status === 'TOO_MANY_REQUESTS') return t('tooMany');
    const tCommon = await getTranslations('common');
    return error.body?.message ?? tCommon('somethingWentWrong');
  }
  return localizedError(error);
}

// Where an email verification link lands: a page that reports the result
// and then continues to where the user was going. In the shopper's language.
function verifyEmailCallback(callbackUrl: string) {
  return localizedPath(
    `/verify-email?callbackUrl=${encodeURIComponent(callbackUrl)}`
  );
}

function formCallbackUrl(formData: FormData) {
  return localizedCallbackPath(formData.get('callbackUrl') as string | null);
}

// Sign in with email and password
export async function signInWithCredentials(
  prevState: unknown,
  formData: FormData
): Promise<FormState> {
  const callbackUrl = await formCallbackUrl(formData);

  try {
    const { email, password } = signInFormSchema.parse({
      email: formData.get('email'),
      password: formData.get('password'),
    });

    await auth.api.signInEmail({
      // Used for the verification link Better Auth resends to unverified users
      body: {
        email,
        password,
        callbackURL: await verifyEmailCallback(callbackUrl),
      },
      headers: await headers(),
    });
  } catch (error) {
    return { success: false, message: await authErrorMessage(error) };
  }

  redirect(callbackUrl);
}

// Create an account. The user signs in by clicking the verification link.
export async function signUpUser(
  prevState: unknown,
  formData: FormData
): Promise<SignUpState> {
  try {
    const { name, email, password } = signUpFormSchema.parse({
      name: formData.get('name'),
      email: formData.get('email'),
      password: formData.get('password'),
      confirmPassword: formData.get('confirmPassword'),
    });

    // Tell the user when the email is already registered (a store decision:
    // clearer sign-up over hiding who has an account). Better Auth stores
    // emails in lower case. On its own it would return the same success
    // response for a taken email without creating anything.
    const existing = await prisma.user.findUnique({
      where: { email: email.toLowerCase() },
      select: { id: true },
    });
    if (existing) {
      const t = await getTranslations('auth.messages');
      return {
        success: false,
        emailTaken: true,
        message: t('emailTaken'),
      };
    }

    await auth.api.signUpEmail({
      body: {
        name,
        email,
        password,
        callbackURL: await verifyEmailCallback(await formCallbackUrl(formData)),
      },
      headers: await headers(),
    });

    const t = await getTranslations('auth.messages');
    return {
      success: true,
      message: t('verificationSent', { email }),
    };
  } catch (error) {
    return { success: false, message: await authErrorMessage(error) };
  }
}

// Start Google or Facebook sign-in (the form's `provider`): redirects to the
// provider, which returns to /api/auth/callback/<provider>. The same button
// signs up a new customer. A failure lands on
// /sign-in?provider=<provider>&error=<code> (Better Auth adds `error`).
export async function signInWithSocial(formData: FormData) {
  const provider = formData.get('provider');
  if (!isSocialProvider(provider) || !enabledSocialProviders.includes(provider))
    return localizedRedirect('/sign-in');

  const errorPath = await localizedPath(`/sign-in?provider=${provider}`);
  const { url } = await auth.api.signInSocial({
    body: {
      provider,
      callbackURL: await formCallbackUrl(formData),
      errorCallbackURL: errorPath,
      disableRedirect: true,
    },
    headers: await headers(),
  });

  if (!url) return localizedRedirect(`/sign-in?provider=${provider}&error=1`);
  redirect(url);
}

// Sign the user out
export async function signOutUser() {
  await auth.api.signOut({ headers: await headers() });

  // The user's bag stays theirs. Give this browser a fresh guest bag id so
  // the next visitor doesn't see it.
  (await cookies()).set('sessionCartId', crypto.randomUUID());

  return localizedRedirect('/');
}

// Email a password reset link. The reply is the same whether or not the
// email has an account.
export async function requestPasswordReset(
  prevState: unknown,
  formData: FormData
): Promise<FormState> {
  try {
    const { email } = forgotPasswordSchema.parse({
      email: formData.get('email'),
    });

    await auth.api.requestPasswordReset({
      body: { email, redirectTo: await localizedPath('/reset-password') },
      headers: await headers(),
    });

    const t = await getTranslations('auth.messages');
    return {
      success: true,
      message: t('resetSent', { email }),
    };
  } catch (error) {
    return { success: false, message: await authErrorMessage(error) };
  }
}

// Set a new password from a reset link. Signs out every session.
export async function resetPassword(
  prevState: unknown,
  formData: FormData
): Promise<FormState> {
  try {
    const { token, password } = resetPasswordSchema.parse({
      token: formData.get('token'),
      password: formData.get('password'),
      confirmPassword: formData.get('confirmPassword'),
    });

    await auth.api.resetPassword({
      body: { newPassword: password, token },
      headers: await headers(),
    });
  } catch (error) {
    return { success: false, message: await authErrorMessage(error) };
  }

  return localizedRedirect('/sign-in?reset=success');
}

// Change the password from the account page. Signs out every other device.
export async function changePassword(
  prevState: unknown,
  formData: FormData
): Promise<FormState> {
  await requireUser();

  try {
    const { currentPassword, password } = changePasswordSchema.parse({
      currentPassword: formData.get('currentPassword'),
      password: formData.get('password'),
      confirmPassword: formData.get('confirmPassword'),
    });

    await auth.api.changePassword({
      body: {
        currentPassword,
        newPassword: password,
        revokeOtherSessions: true,
      },
      headers: await headers(),
    });

    const t = await getTranslations('auth.messages');
    return {
      success: true,
      message: t('passwordChanged'),
    };
  } catch (error) {
    return { success: false, message: await authErrorMessage(error) };
  }
}

// Add a password to an account that only signs in with Google
export async function setPassword(
  prevState: unknown,
  formData: FormData
): Promise<FormState> {
  await requireUser();

  try {
    const { password } = setPasswordSchema.parse({
      password: formData.get('password'),
      confirmPassword: formData.get('confirmPassword'),
    });

    await auth.api.setPassword({
      body: { newPassword: password },
      headers: await headers(),
    });

    revalidatePath('/user/profile');
    const t = await getTranslations('auth.messages');
    return {
      success: true,
      message: t('passwordAdded'),
    };
  } catch (error) {
    return { success: false, message: await authErrorMessage(error) };
  }
}

// Sign out every session except this one
export async function signOutOtherSessions(): Promise<FormState> {
  await requireUser();

  try {
    await auth.api.revokeOtherSessions({ headers: await headers() });
    const t = await getTranslations('auth.messages');
    return { success: true, message: t('otherDevicesSignedOut') };
  } catch (error) {
    return { success: false, message: await authErrorMessage(error) };
  }
}
