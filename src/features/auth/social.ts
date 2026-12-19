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

// What /sign-in says when a social sign-in fails. Better Auth sends the
// person back to /sign-in?provider=<id>&error=<code>.
export function socialErrorMessage(error: string, provider: SocialProvider) {
  const name = SOCIAL_PROVIDER_NAMES[provider];
  switch (error) {
    // The provider gave no email: a phone-only account, or the person
    // declined to share it
    case 'email_not_found':
      return `${name} didn't share an email address with us, and we need one for your account. Allow email access when you try again, or sign up with your email.`;
    // An account with this email exists but its email isn't verified yet
    case 'account_not_linked':
      return "An account with this email already exists but isn't confirmed yet. Sign in below with your email and password, and we'll email you a link to confirm it.";
    // The person pressed Cancel / Not now on the provider's page
    case 'access_denied':
      return `${name} sign-in was cancelled. You can try again, or use your email below.`;
    default:
      return `${name} sign-in didn't work. Please try again.`;
  }
}
