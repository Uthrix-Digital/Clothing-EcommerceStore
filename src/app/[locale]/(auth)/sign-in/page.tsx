import { getTranslations } from 'next-intl/server';
import { Metadata } from 'next';
import { redirect } from 'next/navigation';
import CredentialsSignInForm from '@/features/auth/components/credentials-signin-form';
import GoogleSignInButton from '@/features/auth/components/google-sign-in-button';
import AuthCard, { AuthNotice } from '@/features/auth/components/auth-card';
import { getSession } from '@/lib/auth/guards';
import { isGoogleEnabled } from '@/lib/auth';
import { safeRedirectPath } from '@/lib/utils';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('auth.pages');
  return { title: t('signIn.title') };
}

const SignInPage = async (props: {
  searchParams: Promise<{
    callbackUrl?: string;
    reset?: string;
    error?: string;
  }>;
}) => {
  const { callbackUrl, reset, error } = await props.searchParams;
  const target = safeRedirectPath(callbackUrl);

  const [session, t] = await Promise.all([
    getSession(),
    getTranslations('auth.pages.signIn'),
  ]);

  if (session) {
    return redirect(target);
  }

  return (
    <AuthCard title={t('title')} description={t('description')}>
      {reset === 'success' && (
        <AuthNotice variant='success'>
          {t('resetDone')}
        </AuthNotice>
      )}
      {error && (
        <AuthNotice variant='error'>
          {error === 'google' ? t('googleFailed') : t('failed')}
        </AuthNotice>
      )}
      {isGoogleEnabled && <GoogleSignInButton callbackUrl={target} />}
      <CredentialsSignInForm />
    </AuthCard>
  );
};

export default SignInPage;
