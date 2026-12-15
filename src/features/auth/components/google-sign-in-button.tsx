import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';
import { signInWithGoogle } from '@/features/auth/actions';

// "Continue with Google" plus an "or" divider above the email form. Render it
// only when isGoogleEnabled (lib/auth) is true.
const GoogleSignInButton = ({ callbackUrl }: { callbackUrl: string }) => {
  const t = useTranslations('auth');
  return (
    <div className='space-y-4'>
      <form action={signInWithGoogle}>
        <input type='hidden' name='callbackUrl' value={callbackUrl} />
        <Button type='submit' variant='outline' className='w-full'>
          <GoogleIcon />
          {t('continueWithGoogle')}
        </Button>
      </form>
      <div className='flex items-center gap-3 text-xs uppercase text-muted-foreground'>
        <span className='h-px flex-1 bg-border' />
        {t('or')}
        <span className='h-px flex-1 bg-border' />
      </div>
    </div>
  );
};

// Google "G" mark
const GoogleIcon = () => (
  <svg viewBox='0 0 24 24' aria-hidden='true' className='size-4'>
    <path
      fill='#4285F4'
      d='M23.52 12.27c0-.85-.08-1.66-.22-2.45H12v4.64h6.46a5.52 5.52 0 0 1-2.4 3.62v3h3.88c2.27-2.09 3.58-5.17 3.58-8.81Z'
    />
    <path
      fill='#34A853'
      d='M12 24c3.24 0 5.96-1.07 7.94-2.91l-3.88-3c-1.07.72-2.45 1.15-4.06 1.15-3.12 0-5.77-2.11-6.71-4.95H1.28v3.1A12 12 0 0 0 12 24Z'
    />
    <path
      fill='#FBBC05'
      d='M5.29 14.29a7.2 7.2 0 0 1 0-4.58v-3.1H1.28a12 12 0 0 0 0 10.78l4.01-3.1Z'
    />
    <path
      fill='#EA4335'
      d='M12 4.77c1.76 0 3.34.6 4.59 1.8l3.44-3.44A11.53 11.53 0 0 0 12 0 12 12 0 0 0 1.28 6.61l4.01 3.1C6.23 6.88 8.88 4.77 12 4.77Z'
    />
  </svg>
);

export default GoogleSignInButton;
