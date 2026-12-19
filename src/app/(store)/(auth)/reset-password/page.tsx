import { Metadata } from 'next';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import AuthCard, { AuthNotice } from '@/features/auth/components/auth-card';
import ResetPasswordForm from '@/features/auth/components/reset-password-form';

export async function generateMetadata(): Promise<Metadata> {
  return { title: 'Reset Password' };
}

// The reset email links to /api/auth/reset-password/<token>, which checks the
// token and redirects here with ?token=… or ?error=INVALID_TOKEN.
const ResetPasswordPage = async (props: {
  searchParams: Promise<{ token?: string; error?: string }>;
}) => {
  const { token, error } = await props.searchParams;
  if (error || !token) {
    return (
      <AuthCard title='Link expired' description="We couldn't use this link">
        <AuthNotice variant='error'>This reset link is invalid or has expired. Links work once and for 1 hour.</AuthNotice>
        <Button
          render={<Link href='/forgot-password' />}
          nativeButton={false}
          className='w-full'
        >
          Request a new link
        </Button>
      </AuthCard>
    );
  }

  return (
    <AuthCard title='Choose a new password' description='This signs you out on every other device'>
      <ResetPasswordForm token={token} />
    </AuthCard>
  );
};

export default ResetPasswordPage;
