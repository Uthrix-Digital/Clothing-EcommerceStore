import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';
import { signInWithSocial } from '@/features/auth/actions';
import type { SocialProvider } from '@/features/auth/social';
import {
  FacebookIcon,
  GoogleIcon,
} from '@/features/auth/components/social-icons';

// "Continue with Google / Facebook" plus an "or" divider above the email form.
// Pass enabledSocialProviders (lib/auth); renders nothing when it is empty.
// The same buttons sign in and sign up.
const SocialSignIn = ({
  providers,
  callbackUrl,
}: {
  providers: SocialProvider[];
  callbackUrl: string;
}) => {
  const t = useTranslations('auth');
  if (providers.length === 0) return null;

  return (
    <div className='space-y-4'>
      <div className='space-y-3'>
        {providers.map((provider) => (
          <form key={provider} action={signInWithSocial}>
            <input type='hidden' name='provider' value={provider} />
            <input type='hidden' name='callbackUrl' value={callbackUrl} />
            <Button type='submit' variant='outline' className='w-full'>
              {provider === 'google' ? <GoogleIcon /> : <FacebookIcon />}
              {provider === 'google'
                ? t('continueWithGoogle')
                : t('continueWithFacebook')}
            </Button>
          </form>
        ))}
      </div>
      <div className='flex items-center gap-3 text-xs uppercase text-muted-foreground'>
        <span className='h-px flex-1 bg-border' />
        {t('or')}
        <span className='h-px flex-1 bg-border' />
      </div>
    </div>
  );
};

export default SocialSignIn;
