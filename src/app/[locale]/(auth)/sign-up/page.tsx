import { getTranslations } from 'next-intl/server';
import { Metadata } from 'next';
import { redirect } from 'next/navigation';
import SignUpForm from '@/features/auth/components/sign-up-form';
import SocialSignIn from '@/features/auth/components/social-sign-in';
import AuthCard from '@/features/auth/components/auth-card';
import { getSession } from '@/lib/auth/guards';
import { enabledSocialProviders } from '@/lib/auth';
import { localizedCallbackPath } from '@/i18n/server';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('auth.pages');
  return { title: t('signUp.metaTitle') };
}

const SignUpPage = async (props: {
  searchParams: Promise<{
    callbackUrl?: string;
  }>;
}) => {
  const { callbackUrl } = await props.searchParams;
  const target = await localizedCallbackPath(callbackUrl);

  const [session, t] = await Promise.all([
    getSession(),
    getTranslations('auth.pages.signUp'),
  ]);

  if (session) {
    return redirect(target);
  }

  return (
    <AuthCard title={t('title')} description={t('description')}>
      <SocialSignIn providers={enabledSocialProviders} callbackUrl={target} />
      <SignUpForm />
    </AuthCard>
  );
};

export default SignUpPage;
