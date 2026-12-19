import { safeRedirectPath } from '@/lib/utils';
import { Metadata } from 'next';
import { redirect } from 'next/navigation';
import SignUpForm from '@/features/auth/components/sign-up-form';
import SocialSignIn from '@/features/auth/components/social-sign-in';
import AuthCard from '@/features/auth/components/auth-card';
import { getSession } from '@/lib/auth/guards';
import { enabledSocialProviders } from '@/lib/auth';

export async function generateMetadata(): Promise<Metadata> {
  return { title: 'Sign Up' };
}

const SignUpPage = async (props: {
  searchParams: Promise<{
    callbackUrl?: string;
  }>;
}) => {
  const { callbackUrl } = await props.searchParams;
  const target = safeRedirectPath(callbackUrl, '/');

  const session = await getSession();

  if (session) {
    return redirect(target);
  }

  return (
    <AuthCard title='Create Account' description='Enter your information below to sign up'>
      <SocialSignIn providers={enabledSocialProviders} callbackUrl={target} />
      <SignUpForm />
    </AuthCard>
  );
};

export default SignUpPage;
