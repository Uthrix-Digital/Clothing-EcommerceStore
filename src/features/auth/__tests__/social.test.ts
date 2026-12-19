import { isSocialProvider, socialErrorMessage } from '../social';

describe('isSocialProvider', () => {
  it('accepts the supported providers only', () => {
    expect(isSocialProvider('google')).toBe(true);
    expect(isSocialProvider('facebook')).toBe(true);
    expect(isSocialProvider('github')).toBe(false);
    expect(isSocialProvider(null)).toBe(false);
  });
});

describe('socialErrorMessage', () => {
  it('explains a missing email', () => {
    expect(socialErrorMessage('email_not_found', 'facebook')).toMatch(
      /^Facebook didn't share an email/
    );
  });

  it('explains an existing account that is not verified', () => {
    expect(socialErrorMessage('account_not_linked', 'google')).toMatch(
      /already exists but isn't confirmed/
    );
  });

  it('treats access_denied as a cancel', () => {
    expect(socialErrorMessage('access_denied', 'google')).toBe(
      'Google sign-in was cancelled. You can try again, or use your email below.'
    );
  });

  it('falls back to a general failure', () => {
    expect(socialErrorMessage('invalid_code', 'google')).toBe(
      "Google sign-in didn't work. Please try again."
    );
    expect(socialErrorMessage('state_not_found', 'facebook')).toBe(
      "Facebook sign-in didn't work. Please try again."
    );
  });
});
