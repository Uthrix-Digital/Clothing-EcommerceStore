// Which profile photo URLs (User.image) the site can show, and where copied
// photos live. Client-safe: the Avatar component uses canShowAvatar.

// Copies of social profile photos (lib/auth/avatar.ts), served publicly by
// /api/files like product images
export const AVATAR_PREFIX = 'avatars/';

export function avatarKey(extension: string) {
  return `${AVATAR_PREFIX}${crypto.randomUUID()}.${extension}`;
}

// Hosts next.config.ts allows for next/image profile photos
const REMOTE_AVATAR_HOSTS = ['lh3.googleusercontent.com'];

// Facebook's signed photo links (platform-lookaside.fbsbx.com, *.fbcdn.net):
// they expire, so they are replaced by a copy on the next Facebook sign-in
export function isFacebookPhotoUrl(url: string) {
  const host = hostOf(url);
  return (
    !!host &&
    (host === 'fbsbx.com' ||
      host.endsWith('.fbsbx.com') ||
      host === 'fbcdn.net' ||
      host.endsWith('.fbcdn.net'))
  );
}

// True for our own files and allowed remote hosts. Anything else (such as an
// expired Facebook link) shows the name's initial instead of a broken image.
export function canShowAvatar(url: string | null | undefined): url is string {
  if (!url) return false;
  if (url.startsWith('/') && !url.startsWith('//')) return true;
  const host = hostOf(url);
  return !!host && REMOTE_AVATAR_HOSTS.includes(host);
}

function hostOf(url: string) {
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' ? parsed.hostname : null;
  } catch {
    return null;
  }
}
