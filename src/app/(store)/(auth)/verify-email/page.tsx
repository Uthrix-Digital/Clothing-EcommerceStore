import { safeRedirectPath } from '@/lib/utils';
import { Metadata } from 'next';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import AuthCard, { AuthNotice } from '@/features/auth/components/auth-card';
import { getSession } from '@/lib/auth/guards';

export async function generateMetadata(): Promise<Metadata> {
  return { title: 'Verify Email' };
}

// Where the verification link lands after Better Auth checks the token
// (/api/auth/verify-email). On success the user is already signed in.
const VerifyEmailPage = async (props: {
  searchParams: Promise<{ callbackUrl?: string; error?: string }>;
}) => {
  const { callbackUrl, error } = await props.searchParams;
  const target = safeRedirectPath(callbackUrl, '/');
  if (error) {
    return (
      <AuthCard title='Link expired' description="We couldn't verify your email">
        <AuthNotice variant='error'>This verification link is invalid or has expired.</AuthNotice>
        <p className='text-center text-sm text-muted-foreground'>
          {"Sign in with your email and password and we'll send you a new link."}
        </p>
        <Button
          render={
            <Link href={`/sign-in?callbackUrl=${encodeURIComponent(target)}`} />
          }
          nativeButton={false}
          className='w-full'
        >
          Go to sign in
        </Button>
      </AuthCard>
    );
  }

  const session = await getSession();

  return (
    <AuthCard title='Email verified' description='Thanks for confirming'>
      <AuthNotice variant='success'>
        {session
          ? `You're signed in as ${session.user.email}.`
          : 'Your email is verified. You can sign in now.'}
      </AuthNotice>
      <Button
        render={
          session ? (
            <Link href={target} />
          ) : (
            <Link href={`/sign-in?callbackUrl=${encodeURIComponent(target)}`} />
          )
        }
        nativeButton={false}
        className='w-full'
      >
        {session ? 'Continue' : 'Go to sign in'}
      </Button>
    </AuthCard>
  );
};

export default VerifyEmailPage;
