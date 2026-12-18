import { isSocialProvider, socialErrorKey } from '../social';

describe('isSocialProvider', () => {
  it('accepts the supported providers only', () => {
    expect(isSocialProvider('google')).toBe(true);
    expect(isSocialProvider('facebook')).toBe(true);
    expect(isSocialProvider('github')).toBe(false);
    expect(isSocialProvider(null)).toBe(false);
  });
});

describe('socialErrorKey', () => {
  it('explains a missing email', () => {
    expect(socialErrorKey('email_not_found')).toBe('socialNoEmail');
  });

  it('explains an existing account that is not verified', () => {
    expect(socialErrorKey('account_not_linked')).toBe('socialNotLinked');
  });

  it('treats access_denied as a cancel', () => {
    expect(socialErrorKey('access_denied')).toBe('socialCancelled');
  });

  it('falls back to a general failure', () => {
    expect(socialErrorKey('invalid_code')).toBe('socialFailed');
    expect(socialErrorKey('state_not_found')).toBe('socialFailed');
  });
});
