'use client';

import { useTranslations } from 'next-intl';
import PasswordInput from '@/components/shared/password-input';
import { startTransition, useActionState } from 'react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { resetPassword } from '@/features/auth/actions';
import PasswordRules, {
  PasswordMatch,
} from '@/features/auth/components/password-rules';
import { useNewPassword } from '@/features/auth/use-new-password';

// On success the action redirects to /sign-in?reset=success
const ResetPasswordForm = ({ token }: { token: string }) => {
  const [data, action, pending] = useActionState(resetPassword, {
    success: false,
    message: '',
  });
  const t = useTranslations('auth');
  const pw = useNewPassword();

  // Submit through onSubmit rather than <form action>: React resets a form
  // after its action runs, which would wipe the passwords whenever the server
  // returns an error.
  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!pw.checkBeforeSubmit()) return;
    const formData = new FormData(e.currentTarget);
    startTransition(() => action(formData));
  };

  return (
    <form onSubmit={handleSubmit} noValidate className='space-y-6'>
      <input type='hidden' name='token' value={token} />
      <div>
        <Label htmlFor='password'>{t('newPassword')}</Label>
        <PasswordInput
          id='password'
          name='password'
          maxLength={128}
          autoComplete='new-password'
          {...pw.passwordProps}
          aria-describedby='password-rules'
        />
        <PasswordRules id='password-rules' value={pw.password} />
      </div>
      <div>
        <Label htmlFor='confirmPassword'>{t('confirmNewPassword')}</Label>
        <PasswordInput
          id='confirmPassword'
          name='confirmPassword'
          autoComplete='new-password'
          {...pw.confirmProps}
          aria-describedby='confirmPassword-status'
        />
        <PasswordMatch
          id='confirmPassword-status'
          mismatch={pw.mismatch}
          matched={pw.matched}
        />
      </div>
      <Button type='submit' disabled={pending || !pw.ready} className='w-full'>
        {pending ? t('saving') : t('setNewPassword')}
      </Button>

      {data.message && (
        <div className='text-center text-destructive'>{data.message}</div>
      )}
    </form>
  );
};

export default ResetPasswordForm;
