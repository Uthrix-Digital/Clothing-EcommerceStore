'use client';

import { useLocale, useTranslations } from 'next-intl';
import { localePath } from '@/i18n/locales';
import PasswordInput from '@/components/shared/password-input';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { signUpDefaultValues } from '@/features/auth/defaults';
import { Link } from '@/i18n/navigation';
import {
  startTransition,
  useActionState,
  useEffect,
  useRef,
  useState,
} from 'react';
import { signUpUser } from '@/features/auth/actions';
import { useSearchParams } from 'next/navigation';
import { useRouter } from '@/i18n/navigation';
import { useToast } from '@/hooks/use-toast';
import { ToastAction } from '@/components/ui/toast';
import { MailCheckIcon } from 'lucide-react';
import PasswordRules, {
  PasswordMatch,
} from '@/features/auth/components/password-rules';
import { useNewPassword } from '@/features/auth/use-new-password';
import { z } from 'zod';

// Same rules as signUpFormSchema, worded for the field they sit under
// (keys of auth.fieldErrors)
const emailFormat = z.string().email();
const fieldError = {
  name: (value: string) => {
    if (!value.trim()) return 'nameRequired' as const;
    if (value.length < 3) return 'nameMin' as const;
  },
  email: (value: string) => {
    if (!value.trim()) return 'emailRequired' as const;
    if (!emailFormat.safeParse(value).success) {
      return 'emailInvalid' as const;
    }
  },
};

const FieldError = ({ id, message }: { id: string; message?: string }) =>
  message ? (
    <p id={id} className='mt-1 text-xs text-destructive'>
      {message}
    </p>
  ) : null;

const SignUpForm = () => {
  const t = useTranslations('auth');
  const [data, action, pending] = useActionState(signUpUser, {
    success: false,
    message: '',
  });

  const searchParams = useSearchParams();
  const locale = useLocale();
  // Home in the page's language when there is no callbackUrl
  const callbackUrl =
    searchParams.get('callbackUrl') || localePath(locale, '/');
  const signInHref = `/sign-in?callbackUrl=${encodeURIComponent(callbackUrl)}`;
  const router = useRouter();
  const { toast } = useToast();

  // Each submission returns a new state object: toast its error once
  useEffect(() => {
    if (data.success || !data.message) return;
    toast({
      variant: 'destructive',
      description: data.emailTaken
        ? t('emailTakenHint', { message: data.message })
        : data.message,
      action: data.emailTaken ? (
        <ToastAction
          altText={t('signInLower')}
          onClick={() => router.push(signInHref)}
        >
          {t('signInLower')}
        </ToastAction>
      ) : undefined,
    });
  }, [data, toast, router, signInHref, t]);

  const [name, setName] = useState(signUpDefaultValues.name);
  const [email, setEmail] = useState(signUpDefaultValues.email);
  // A field shows its error once the user has left it or tried to submit,
  // then updates as they type
  const [touched, setTouched] = useState({ name: false, email: false });
  const nameErrorKey = touched.name ? fieldError.name(name) : undefined;
  const emailErrorKey = touched.email ? fieldError.email(email) : undefined;
  const nameError = nameErrorKey && t(`fieldErrors.${nameErrorKey}`);
  const emailError = emailErrorKey && t(`fieldErrors.${emailErrorKey}`);
  const nameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);

  const pw = useNewPassword();

  // Submit through onSubmit rather than <form action>: React resets a form
  // after its action runs, which would wipe what the user typed whenever the
  // server returns an error.
  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setTouched({ name: true, email: true });
    if (fieldError.name(name)) return nameRef.current?.focus();
    if (fieldError.email(email)) return emailRef.current?.focus();
    if (!pw.checkBeforeSubmit()) return;
    const formData = new FormData(e.currentTarget);
    startTransition(() => action(formData));
  };

  // After sign-up the user must verify their email before signing in
  if (data.success) {
    return (
      <div className='space-y-4 text-center'>
        <MailCheckIcon className='mx-auto size-10' />
        <p className='font-bold'>{t('checkInbox')}</p>
        <p className='text-sm text-muted-foreground'>{data.message}</p>
        <p className='text-sm text-muted-foreground'>
          {t.rich('noEmail', {
            link: (chunks) => (
              <Link href='/sign-in' className='link'>
                {chunks}
              </Link>
            ),
          })}
        </p>
      </div>
    );
  }

  // noValidate: errors show in red under each field instead of the browser's
  // popups
  return (
    <form onSubmit={handleSubmit} noValidate>
      <input type='hidden' name='callbackUrl' value={callbackUrl} />
      <div className='space-y-6'>
        <div>
          <Label htmlFor='name'>{t('name')}</Label>
          <Input
            id='name'
            name='name'
            type='text'
            ref={nameRef}
            autoComplete='name'
            value={name}
            onChange={(e) => setName(e.target.value)}
            onBlur={() => setTouched((t) => ({ ...t, name: true }))}
            aria-invalid={!!nameError || undefined}
            aria-describedby={nameError ? 'name-error' : undefined}
          />
          <FieldError id='name-error' message={nameError} />
        </div>
        <div>
          <Label htmlFor='email'>{t('email')}</Label>
          <Input
            id='email'
            name='email'
            type='email'
            ref={emailRef}
            autoComplete='email'
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            onBlur={() => setTouched((t) => ({ ...t, email: true }))}
            aria-invalid={!!emailError || undefined}
            aria-describedby={emailError ? 'email-error' : undefined}
          />
          <FieldError id='email-error' message={emailError} />
        </div>
        <div>
          <Label htmlFor='password'>{t('password')}</Label>
          <PasswordInput
            id='password'
            name='password'
            required
            minLength={8}
            maxLength={128}
            autoComplete='new-password'
            {...pw.passwordProps}
            aria-describedby='password-rules'
          />
          <PasswordRules id='password-rules' value={pw.password} />
        </div>
        <div>
          <Label htmlFor='confirmPassword'>{t('confirmPassword')}</Label>
          <PasswordInput
            id='confirmPassword'
            name='confirmPassword'
            required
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
        <div>
          <Button
            type='submit'
            disabled={pending || !pw.ready}
            className='w-full'
            variant='default'
          >
            {pending ? t('submitting') : t('signUp')}
          </Button>
        </div>

        <div className='text-sm text-center text-muted-foreground'>
          {t('haveAccount')}{' '}
          <Link href={signInHref} className='link'>
            {t('signIn')}
          </Link>
        </div>
      </div>
    </form>
  );
};

export default SignUpForm;
