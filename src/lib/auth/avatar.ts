import 'server-only';

import { prisma } from '@/lib/db/prisma';
import {
  fileUrl,
  files,
  IMAGE_MAX_BYTES,
  IMMUTABLE_CACHE,
  imageExtension,
  keyFromFileUrl,
} from '@/lib/storage';
import {
  AVATAR_PREFIX,
  avatarKey,
  isFacebookPhotoUrl,
} from '@/lib/auth/avatar-url';

// Facebook profile photos (User.image after a Facebook sign-in) are signed CDN
// links that are only 50px and stop working after a few weeks. After each
// Facebook sign-in, while the user has a Facebook link or no photo, fetch a
// 200px copy with the user's token and keep it in our bucket under avatars/.
// Never fails the sign-in: on any error the user keeps what they had (the
// avatar then shows their initial).
export async function copyFacebookAvatar(userId: string) {
  try {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { image: true },
    });
    if (!user || (user.image && !isFacebookPhotoUrl(user.image))) return;

    const account = await prisma.account.findFirst({
      where: { userId, providerId: 'facebook' },
      select: { accessToken: true },
    });
    if (!account?.accessToken) return;

    // The photo's CDN link (redirect=false returns it as JSON). Facebook's
    // grey default silhouette is skipped: the initial looks better.
    const info = await fetch(
      'https://graph.facebook.com/v24.0/me/picture?width=200&height=200&redirect=false',
      {
        headers: { Authorization: `Bearer ${account.accessToken}` },
        signal: AbortSignal.timeout(4000),
      }
    );
    if (!info.ok) return;
    const { data } = (await info.json()) as {
      data?: { url?: string; is_silhouette?: boolean };
    };
    if (!data?.url || data.is_silhouette) return;

    const photo = await fetch(data.url, { signal: AbortSignal.timeout(4000) });
    const contentType = photo.headers.get('content-type')?.split(';')[0] ?? '';
    const extension = imageExtension(contentType);
    if (!photo.ok || !extension) return;

    const bytes = new Uint8Array(await photo.arrayBuffer());
    if (bytes.byteLength === 0 || bytes.byteLength > IMAGE_MAX_BYTES) return;

    const key = avatarKey(extension);
    await files.upload(key, new Blob([bytes], { type: contentType }), {
      contentType,
      cacheControl: IMMUTABLE_CACHE,
    });
    await prisma.user.update({
      where: { id: userId },
      data: { image: fileUrl(key) },
    });
  } catch (error) {
    console.warn('Could not copy the Facebook profile photo', error);
  }
}

// Remove a stored avatar copy (account deleted). Other images are left alone.
export async function deleteAvatarFile(image: string | null | undefined) {
  const key = image ? keyFromFileUrl(image) : null;
  if (!key?.startsWith(AVATAR_PREFIX)) return;
  try {
    await files.delete(key);
  } catch (error) {
    console.warn('Could not delete the avatar file', error);
  }
}
