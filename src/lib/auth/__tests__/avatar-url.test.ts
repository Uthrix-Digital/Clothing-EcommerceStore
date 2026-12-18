import {
  avatarKey,
  canShowAvatar,
  isFacebookPhotoUrl,
} from '@/lib/auth/avatar-url';

const FACEBOOK_LINK =
  'https://platform-lookaside.fbsbx.com/platform/profilepic/?asid=1&height=50&width=50&ext=1800191706&hash=abc';

describe('isFacebookPhotoUrl', () => {
  it('spots Facebook photo links', () => {
    expect(isFacebookPhotoUrl(FACEBOOK_LINK)).toBe(true);
    expect(
      isFacebookPhotoUrl('https://scontent.xx.fbcdn.net/v/t1.30497-1/a.jpg')
    ).toBe(true);
  });

  it('ignores other photos', () => {
    expect(isFacebookPhotoUrl('/api/files/avatars/a.jpg')).toBe(false);
    expect(isFacebookPhotoUrl('https://lh3.googleusercontent.com/a/x')).toBe(
      false
    );
    expect(isFacebookPhotoUrl('https://evilfbsbx.com/a.jpg')).toBe(false);
  });
});

describe('canShowAvatar', () => {
  it('shows our own files and Google photos', () => {
    expect(canShowAvatar('/api/files/avatars/a.jpg')).toBe(true);
    expect(canShowAvatar('https://lh3.googleusercontent.com/a/x=s96-c')).toBe(
      true
    );
  });

  it('falls back to the initial for anything else', () => {
    expect(canShowAvatar(null)).toBe(false);
    expect(canShowAvatar('')).toBe(false);
    expect(canShowAvatar(FACEBOOK_LINK)).toBe(false);
    expect(canShowAvatar('//example.com/a.jpg')).toBe(false);
    expect(canShowAvatar('http://lh3.googleusercontent.com/a')).toBe(false);
  });
});

describe('avatarKey', () => {
  it('stores copies under avatars/', () => {
    expect(avatarKey('jpg')).toMatch(/^avatars\/[0-9a-f-]{36}\.jpg$/);
  });
});
