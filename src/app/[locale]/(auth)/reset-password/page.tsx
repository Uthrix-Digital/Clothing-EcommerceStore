import { getTranslations } from 'next-intl/server';
import { Metadata } from 'next';
import { Link } from '@/i18n/navigation';
import { Button } from '@/components/ui/button';
import AuthCard, { AuthNotice } from '@/features/auth/components/auth-card';
import ResetPasswordForm from '@/features/auth/components/reset-password-form';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('auth.pages');
  return { title: t('reset.metaTitle') };
}

// The reset email links to /api/auth/reset-password/<token>, which checks the
// token and redirects here with ?token=… or ?error=INVALID_TOKEN.
const ResetPasswordPage = async (props: {
  searchParams: Promise<{ token?: string; error?: string }>;
}) => {
  const { token, error } = await props.searchParams;
  const t = await getTranslations('auth.pages.reset');

  if (error || !token) {
    return (
      <AuthCard
        title={t('expiredTitle')}
        description={t('expiredDescription')}
      >
        <AuthNotice variant='error'>
          {t('expiredNotice')}
        </AuthNotice>
        <Button
          render={<Link href='/forgot-password' />}
          nativeButton={false}
          className='w-full'
        >
          {t('requestNew')}
        </Button>
      </AuthCard>
    );
  }

  return (
    <AuthCard title={t('title')} description={t('description')}>
      <ResetPasswordForm token={token} />
    </AuthCard>
  );
};

export default ResetPasswordPage;
