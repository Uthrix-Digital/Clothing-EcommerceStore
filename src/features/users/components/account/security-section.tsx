'use client';
import PasswordInput from '@/components/shared/password-input';
import { useActionState, useEffect, useRef, useTransition } from 'react';
import { useFormStatus } from 'react-dom';
import {
  CheckCircle2Icon,
  KeyRoundIcon,
  Loader,
  LogOutIcon,
  MailIcon,
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import {
  changePassword,
  setPassword,
  signOutOtherSessions,
} from '@/features/auth/actions';
import { checkoutInputClass } from '@/features/checkout/components/shipping-address-form';
import AccountCard, {
  Field,
  outlineButtonClass,
  primaryButtonClass,
} from '@/features/users/components/account/account-card';
import {
  FacebookIcon,
  GoogleIcon,
} from '@/features/auth/components/social-icons';
import {
  SOCIAL_PROVIDER_NAMES,
  SOCIAL_PROVIDERS,
  type SocialProvider,
} from '@/features/auth/social';

const SubmitButton = ({ label }: { label: string }) => {
  const { pending } = useFormStatus();
  return (
    <button type='submit' disabled={pending} className={primaryButtonClass}>
      {pending && <Loader className='size-4 animate-spin' />}
      {label}
    </button>
  );
};

// Change the password, or add one when the account only uses Google or
// Facebook
const PasswordForm = ({ hasPassword }: { hasPassword: boolean }) => {
  const [state, action] = useActionState(
    hasPassword ? changePassword : setPassword,
    { success: false, message: '' }
  );
  const formRef = useRef<HTMLFormElement>(null);

  // Clear the fields once the password is saved
  useEffect(() => {
    if (state.success) formRef.current?.reset();
  }, [state]);

  return (
    <form ref={formRef} action={action} className='flex flex-col gap-5'>
      <div className='grid gap-5 sm:grid-cols-2'>
        {hasPassword && (
          <Field
            label='Current password'
            htmlFor='currentPassword'
            className='sm:col-span-2'
          >
            <PasswordInput
              plain
              id='currentPassword'
              name='currentPassword'
              required
              autoComplete='current-password'
              className={checkoutInputClass}
            />
          </Field>
        )}
        <Field
          label='New password'
          htmlFor='password'
          hint='Use at least 8 characters, with a number and a special character.'
        >
          <PasswordInput
            plain
            id='password'
            name='password'
            required
            minLength={8}
            maxLength={128}
            autoComplete='new-password'
            className={checkoutInputClass}
          />
        </Field>
        <Field label='Confirm new password' htmlFor='confirmPassword'>
          <PasswordInput
            plain
            id='confirmPassword'
            name='confirmPassword'
            required
            autoComplete='new-password'
            className={checkoutInputClass}
          />
        </Field>
      </div>

      {state.message && (
        <p
          role={state.success ? 'status' : 'alert'}
          className={
            state.success
              ? 'text-sm text-[#1b8a09]'
              : 'text-sm text-destructive'
          }
        >
          {state.message}
        </p>
      )}

      <div>
        <SubmitButton
          label={hasPassword ? 'Update password' : 'Add password'}
        />
      </div>
    </form>
  );
};

const SignInMethod = ({
  icon,
  label,
  connected,
}: {
  icon: React.ReactNode;
  label: string;
  connected: boolean;
}) => {
  return (
    <li className='flex items-center justify-between gap-3 rounded-xl border border-brand-line px-4 py-3'>
      <span className='flex items-center gap-3 font-semibold text-brand-ink'>
        {icon}
        {label}
      </span>
      {connected ? (
        <span className='inline-flex items-center gap-1 text-xs font-bold text-[#1b8a09]'>
          <CheckCircle2Icon className='size-4' aria-hidden='true' /> Connected
        </span>
      ) : (
        <span className='text-xs font-semibold text-brand-gray'>
          Not set up
        </span>
      )}
    </li>
  );
};

const SOCIAL_ICONS: Record<SocialProvider, React.ReactNode> = {
  google: <GoogleIcon className='size-5' />,
  facebook: <FacebookIcon className='size-5' />,
};

const SecuritySection = ({
  hasPassword,
  connected,
  available,
}: {
  hasPassword: boolean;
  // Social sign-ins linked to this account
  connected: SocialProvider[];
  // Social sign-ins the store offers
  available: SocialProvider[];
}) => {
  const { toast } = useToast();
  // Offered or already linked (a linked one stays listed if it is switched off)
  const shown = SOCIAL_PROVIDERS.filter(
    (p) => available.includes(p) || connected.includes(p)
  );
  const notConnected = available.filter((p) => !connected.includes(p));
  const [isSigningOut, startSignOut] = useTransition();

  const signOutOthers = () =>
    startSignOut(async () => {
      const res = await signOutOtherSessions();
      toast({
        variant: res.success ? 'default' : 'destructive',
        description: res.message,
      });
    });

  return (
    <AccountCard
      id='security'
      icon={KeyRoundIcon}
      title='Password & security'
      description={
        hasPassword || connected.length === 0
          ? 'Changing your password signs you out on every other device.'
          : `You sign in with ${SOCIAL_PROVIDER_NAMES[connected[0]]}. Add a password to also sign in with your email.`
      }
    >
      <div className='flex flex-col gap-8'>
        <PasswordForm hasPassword={hasPassword} />

        <div className='flex flex-col gap-3 border-t border-brand-line pt-6'>
          <h3 className='font-semibold text-brand-ink'>Sign-in methods</h3>
          <ul className='grid gap-3 sm:grid-cols-2'>
            <SignInMethod
              icon={<MailIcon className='size-5 text-brand-teal' />}
              label='Email & password'
              connected={hasPassword}
            />
            {shown.map((provider) => (
              <SignInMethod
                key={provider}
                icon={SOCIAL_ICONS[provider]}
                label={SOCIAL_PROVIDER_NAMES[provider]}
                connected={connected.includes(provider)}
              />
            ))}
          </ul>
          {notConnected.map((provider) => (
            <p key={provider} className='text-sm text-brand-body'>
              {'To connect '}
              {SOCIAL_PROVIDER_NAMES[provider]}
              {', sign out and choose “Continue with '}
              {SOCIAL_PROVIDER_NAMES[provider]}” with an account that uses this
              email address.
            </p>
          ))}
        </div>

        <div className='flex flex-wrap items-center justify-between gap-4 border-t border-brand-line pt-6'>
          <div>
            <h3 className='font-semibold text-brand-ink'>Other devices</h3>
            <p className='text-sm text-brand-body'>
              {
                "Signed in somewhere you don't recognize? Sign out everywhere except here."
              }
            </p>
          </div>
          <button
            type='button'
            onClick={signOutOthers}
            disabled={isSigningOut}
            className={outlineButtonClass}
          >
            {isSigningOut ? (
              <Loader className='size-4 animate-spin' />
            ) : (
              <LogOutIcon className='size-4' aria-hidden='true' />
            )}
            Sign out other devices
          </button>
        </div>
      </div>
    </AccountCard>
  );
};

export default SecuritySection;
