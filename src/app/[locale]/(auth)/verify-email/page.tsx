import NextLink from 'next/link';
import { getTranslations } from 'next-intl/server';
import { Metadata } from 'next';
import { Link } from '@/i18n/navigation';
import { Button } from '@/components/ui/button';
import AuthCard, { AuthNotice } from '@/features/auth/components/auth-card';
import { getSession } from '@/lib/auth/guards';
import { safeRedirectPath } from '@/lib/utils';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('auth.pages');
  return { title: t('verify.metaTitle') };
}

// Where the verification link lands after Better Auth checks the token
// (/api/auth/verify-email). On success the user is already signed in.
const VerifyEmailPage = async (props: {
  searchParams: Promise<{ callbackUrl?: string; error?: string }>;
}) => {
  const { callbackUrl, error } = await props.searchParams;
  const target = safeRedirectPath(callbackUrl);
  const t = await getTranslations('auth.pages.verify');

  if (error) {
    return (
      <AuthCard
        title={t('expiredTitle')}
        description={t('expiredDescription')}
      >
        <AuthNotice variant='error'>
          {t('expiredNotice')}
        </AuthNotice>
        <p className='text-center text-sm text-muted-foreground'>
          {t('newLinkHint')}
        </p>
        <Button
          render={
            <Link href={`/sign-in?callbackUrl=${encodeURIComponent(target)}`} />
          }
          nativeButton={false}
          className='w-full'
        >
          {t('goToSignIn')}
        </Button>
      </AuthCard>
    );
  }

  const session = await getSession();

  return (
    <AuthCard title={t('title')} description={t('description')}>
      <AuthNotice variant='success'>
        {session
          ? t('signedInAs', { email: session.user.email })
          : t('verified')}
      </AuthNotice>
      <Button
        render={
          session ? (
            // `target` is a full path (it may already carry /si)
            <NextLink href={target} />
          ) : (
            <Link href={`/sign-in?callbackUrl=${encodeURIComponent(target)}`} />
          )
        }
        nativeButton={false}
        className='w-full'
      >
        {session ? t('continue') : t('goToSignIn')}
      </Button>
    </AuthCard>
  );
};

export default VerifyEmailPage;
