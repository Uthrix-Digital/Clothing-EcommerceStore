import { getTranslations } from 'next-intl/server';
import { Metadata } from 'next';
import AuthCard from '@/features/auth/components/auth-card';
import ForgotPasswordForm from '@/features/auth/components/forgot-password-form';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('auth.pages');
  return { title: t('forgot.metaTitle') };
}

const ForgotPasswordPage = async () => {
  const t = await getTranslations('auth.pages.forgot');
  return (
    <AuthCard title={t('title')} description={t('description')}>
      <ForgotPasswordForm />
    </AuthCard>
  );
};

export default ForgotPasswordPage;
