import { getTranslations } from 'next-intl/server';
import { Metadata } from 'next';
import { redirect } from 'next/navigation';
import CredentialsSignInForm from '@/features/auth/components/credentials-signin-form';
import SocialSignIn from '@/features/auth/components/social-sign-in';
import AuthCard, { AuthNotice } from '@/features/auth/components/auth-card';
import { getSession } from '@/lib/auth/guards';
import { enabledSocialProviders } from '@/lib/auth';
import { localizedCallbackPath } from '@/i18n/server';
import {
  isSocialProvider,
  SOCIAL_PROVIDER_NAMES,
  socialErrorKey,
} from '@/features/auth/social';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('auth.pages');
  return { title: t('signIn.title') };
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
  const target = await localizedCallbackPath(callbackUrl);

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
        <AuthNotice variant='success'>{t('resetDone')}</AuthNotice>
      )}
      {error && (
        <AuthNotice variant='error'>
          {isSocialProvider(provider)
            ? t(socialErrorKey(error), {
                provider: SOCIAL_PROVIDER_NAMES[provider],
              })
            : t('failed')}
        </AuthNotice>
      )}
      <SocialSignIn providers={enabledSocialProviders} callbackUrl={target} />
      <CredentialsSignInForm />
    </AuthCard>
  );
};

export default SignInPage;
