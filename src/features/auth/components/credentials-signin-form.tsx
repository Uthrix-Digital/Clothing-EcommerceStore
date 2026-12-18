'use client';

import { useLocale, useTranslations } from 'next-intl';
import { localePath } from '@/i18n/locales';
import PasswordInput from '@/components/shared/password-input';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { signInDefaultValues } from '@/features/auth/defaults';
import { Link } from '@/i18n/navigation';
import { useActionState } from 'react';
import { useFormStatus } from 'react-dom';
import { signInWithCredentials } from '@/features/auth/actions';
import { useSearchParams } from 'next/navigation';

const SignInButton = () => {
  const t = useTranslations('auth');
  const { pending } = useFormStatus();

  return (
    <Button
      type='submit'
      disabled={pending}
      className='w-full'
      variant='default'
    >
      {pending ? t('signingIn') : t('signIn')}
    </Button>
  );
};

const CredentialsSignInForm = () => {
  const t = useTranslations('auth');
  const [data, action] = useActionState(signInWithCredentials, {
    success: false,
    message: '',
  });

  const searchParams = useSearchParams();
  const locale = useLocale();
  // Home in the page's language when there is no callbackUrl
  const callbackUrl =
    searchParams.get('callbackUrl') || localePath(locale, '/');

  return (
    <form action={action}>
      <input type='hidden' name='callbackUrl' value={callbackUrl} />
      <div className='space-y-6'>
        <div>
          <Label htmlFor='email'>{t('email')}</Label>
          <Input
            id='email'
            name='email'
            type='email'
            required
            autoComplete='email'
            defaultValue={signInDefaultValues.email}
          />
        </div>
        <div>
          <div className='flex-between'>
            <Label htmlFor='password'>{t('password')}</Label>
            <Link href='/forgot-password' className='text-sm link'>
              {t('forgotPassword')}
            </Link>
          </div>
          <PasswordInput
            id='password'
            name='password'
            required
            autoComplete='current-password'
            defaultValue={signInDefaultValues.password}
          />
        </div>
        <div>
          <SignInButton />
        </div>

        {data && !data.success && data.message && (
          <div className='text-center text-destructive'>{data.message}</div>
        )}

        <div className='text-sm text-center text-muted-foreground'>
          {t('noAccount')}{' '}
          <Link
            href={`/sign-up?callbackUrl=${encodeURIComponent(callbackUrl)}`}
            className='link'
          >
            {t('signUp')}
          </Link>
        </div>
      </div>
    </form>
  );
};

export default CredentialsSignInForm;
