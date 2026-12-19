import { safeRedirectPath } from '@/lib/utils';
import { Metadata } from 'next';
import { redirect } from 'next/navigation';
import CredentialsSignInForm from '@/features/auth/components/credentials-signin-form';
import SocialSignIn from '@/features/auth/components/social-sign-in';
import AuthCard, { AuthNotice } from '@/features/auth/components/auth-card';
import { getSession } from '@/lib/auth/guards';
import { enabledSocialProviders } from '@/lib/auth';
import {
  isSocialProvider,
  socialErrorMessage,
} from '@/features/auth/social';

export async function generateMetadata(): Promise<Metadata> {
  return { title: 'Sign In' };
}

const SignInPage = async (props: {
  searchParams: Promise<{
    callbackUrl?: string;
    reset?: string;
    error?: string | string[];
    provider?: string;
  }>;
}) => {
  const { callbackUrl, reset, provider, ...params } = await props.searchParams;
  // Better Auth appends its own `error`, so there can be more than one
  const error = [params.error].flat().at(-1);
  const target = safeRedirectPath(callbackUrl, '/');

  const session = await getSession();

  if (session) {
    return redirect(target);
  }

  return (
    <AuthCard title='Sign In' description='Sign in to your account'>
      {reset === 'success' && (
        <AuthNotice variant='success'>Your password was changed. Sign in with your new password.</AuthNotice>
      )}
      {error && (
        <AuthNotice variant='error'>
          {isSocialProvider(provider)
            ? socialErrorMessage(error, provider)
            : 'Sign-in failed. Please try again.'}
        </AuthNotice>
      )}
      <SocialSignIn providers={enabledSocialProviders} callbackUrl={target} />
      <CredentialsSignInForm />
    </AuthCard>
  );
};

export default SignInPage;
