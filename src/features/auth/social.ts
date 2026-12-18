// Social sign-in (Google, Facebook): which providers exist, and which message
// /sign-in shows when one fails. Client-safe; lib/auth decides which are on.

export const SOCIAL_PROVIDERS = ['google', 'facebook'] as const;
export type SocialProvider = (typeof SOCIAL_PROVIDERS)[number];

export const SOCIAL_PROVIDER_NAMES: Record<SocialProvider, string> = {
  google: 'Google',
  facebook: 'Facebook',
};

export function isSocialProvider(value: unknown): value is SocialProvider {
  return SOCIAL_PROVIDERS.includes(value as SocialProvider);
}

// Message key (auth.pages.signIn.<key>) for a failed social sign-in. Better
// Auth sends the person back to /sign-in?provider=<id>&error=<code>.
export type SocialErrorKey =
  | 'socialNoEmail'
  | 'socialNotLinked'
  | 'socialCancelled'
  | 'socialFailed';

export function socialErrorKey(error: string): SocialErrorKey {
  switch (error) {
    // The provider gave no email: a phone-only account, or the person
    // declined to share it
    case 'email_not_found':
      return 'socialNoEmail';
    // An account with this email exists but its email isn't verified yet
    case 'account_not_linked':
      return 'socialNotLinked';
    // The person pressed Cancel / Not now on the provider's page
    case 'access_denied':
      return 'socialCancelled';
    default:
      return 'socialFailed';
  }
}
