'use server';

import { formatError, safeRedirectPath } from '@/lib/utils';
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

type FormState = { success: boolean; message: string };
type SignUpState = FormState & { emailTaken?: boolean };

// Better Auth error codes these forms can hit, and what to tell the user
const AUTH_ERROR_MESSAGES: Record<string, string> = {
  INVALID_EMAIL_OR_PASSWORD: 'Invalid email or password',
  EMAIL_NOT_VERIFIED:
    'Please verify your email first. We sent you a new verification link.',
  PASSWORD_TOO_SHORT: 'Password must be at least 8 characters',
  PASSWORD_TOO_LONG: 'Password must be at most 128 characters',
  INVALID_TOKEN:
    'This reset link is invalid or has expired. Please request a new one.',
  INVALID_PASSWORD: 'Your current password is incorrect',
  CREDENTIAL_ACCOUNT_NOT_FOUND: "This account doesn't have a password yet",
  SESSION_EXPIRED:
    'For your security, please sign out and sign in again, then retry.',
  SESSION_NOT_FRESH:
    'For your security, please sign out and sign in again, then retry.',
};

async function authErrorMessage(error: unknown) {
  if (isAPIError(error)) {
    const code = error.body?.code;
    if (code && code in AUTH_ERROR_MESSAGES) return AUTH_ERROR_MESSAGES[code];
    if (error.status === 'TOO_MANY_REQUESTS')
      return 'Too many attempts. Please wait a minute and try again.';
    return error.body?.message ?? 'Something went wrong. Please try again.';
  }
  return formatError(error);
}

// Where an email verification link lands: a page that reports the result
// and then continues to where the user was going.
function verifyEmailCallback(callbackUrl: string) {
  return `/verify-email?callbackUrl=${encodeURIComponent(callbackUrl)}`;
}

function formCallbackUrl(formData: FormData) {
  return safeRedirectPath(formData.get('callbackUrl') as string | null, '/');
}

// Sign in with email and password
export async function signInWithCredentials(
  prevState: unknown,
  formData: FormData
): Promise<FormState> {
  const callbackUrl = formCallbackUrl(formData);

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
        callbackURL: verifyEmailCallback(callbackUrl),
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
      return {
        success: false,
        emailTaken: true,
        message: 'An account with this email already exists.',
      };
    }

    await auth.api.signUpEmail({
      body: {
        name,
        email,
        password,
        callbackURL: verifyEmailCallback(formCallbackUrl(formData)),
      },
      headers: await headers(),
    });
    return {
      success: true,
      message: `We sent a verification link to ${email}. Open it to finish creating your account.`,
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
    return redirect('/sign-in');

  const errorPath = `/sign-in?provider=${provider}`;
  const { url } = await auth.api.signInSocial({
    body: {
      provider,
      callbackURL: formCallbackUrl(formData),
      errorCallbackURL: errorPath,
      disableRedirect: true,
    },
    headers: await headers(),
  });

  if (!url) return redirect(`/sign-in?provider=${provider}&error=1`);
  redirect(url);
}

// Sign the user out
export async function signOutUser() {
  await auth.api.signOut({ headers: await headers() });

  // The user's bag stays theirs. Give this browser a fresh guest bag id so
  // the next visitor doesn't see it.
  (await cookies()).set('sessionCartId', crypto.randomUUID());

  return redirect('/');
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
      body: { email, redirectTo: '/reset-password' },
      headers: await headers(),
    });
    return {
      success: true,
      message: `If ${email} has an account, we sent it a link to reset the password. The link expires in 1 hour.`,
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

  return redirect('/sign-in?reset=success');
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
    return {
      success: true,
      message: 'Password changed. Other devices have been signed out.',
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
    return {
      success: true,
      message: 'Password added. You can now also sign in with your email.',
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
    return { success: true, message: 'Signed out of all other devices.' };
  } catch (error) {
    return { success: false, message: await authErrorMessage(error) };
  }
}
