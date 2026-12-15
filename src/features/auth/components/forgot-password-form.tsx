'use client';

import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { useActionState } from 'react';
import { useFormStatus } from 'react-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { requestPasswordReset } from '@/features/auth/actions';
import { AuthNotice } from '@/features/auth/components/auth-card';

const SubmitButton = () => {
  const t = useTranslations('auth');
  const { pending } = useFormStatus();

  return (
    <Button type='submit' disabled={pending} className='w-full'>
      {pending ? t('sending') : t('sendResetLink')}
    </Button>
  );
};

const ForgotPasswordForm = () => {
  const t = useTranslations('auth');
  const [data, action] = useActionState(requestPasswordReset, {
    success: false,
    message: '',
  });

  if (data.success) {
    return (
      <div className='space-y-4'>
        <AuthNotice variant='success'>{data.message}</AuthNotice>
        <p className='text-center text-sm'>
          <Link href='/sign-in' className='link'>
            {t('backToSignIn')}
          </Link>
        </p>
      </div>
    );
  }

  return (
    <form action={action} className='space-y-6'>
      <div>
        <Label htmlFor='email'>{t('email')}</Label>
        <Input
          id='email'
          name='email'
          type='email'
          required
          autoComplete='email'
        />
      </div>
      <SubmitButton />

      {data.message && (
        <div className='text-center text-destructive'>{data.message}</div>
      )}

      <p className='text-center text-sm text-muted-foreground'>
        {t('remembered')}{' '}
        <Link href='/sign-in' className='link'>
          {t('signInLower')}
        </Link>
      </p>
    </form>
  );
};

export default ForgotPasswordForm;
