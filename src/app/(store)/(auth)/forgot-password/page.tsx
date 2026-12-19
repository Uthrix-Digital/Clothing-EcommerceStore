import { Metadata } from 'next';
import AuthCard from '@/features/auth/components/auth-card';
import ForgotPasswordForm from '@/features/auth/components/forgot-password-form';

export async function generateMetadata(): Promise<Metadata> {
  return { title: 'Forgot Password' };
}

const ForgotPasswordPage = async () => {
  return (
    <AuthCard title='Forgot password' description="Enter your email and we'll send you a link to reset your password">
      <ForgotPasswordForm />
    </AuthCard>
  );
};

export default ForgotPasswordPage;
