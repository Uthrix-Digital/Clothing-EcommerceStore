import { beforeEach, describe, expect, it, jest } from '@jest/globals';

jest.mock('server-only', () => ({}));

const mockUpload = jest.fn<(...args: unknown[]) => Promise<object>>(
  async () => ({})
);
const mockDelete = jest.fn<(...args: unknown[]) => Promise<void>>(
  async () => {}
);
jest.mock('@/lib/storage', () => ({
  files: {
    upload: (...args: unknown[]) => mockUpload(...args),
    delete: (...args: unknown[]) => mockDelete(...args),
  },
  fileUrl: (key: string) => `/api/files/${key}`,
  keyFromFileUrl: (url: string) =>
    url.startsWith('/api/files/') ? url.slice('/api/files/'.length) : null,
  imageExtension: (type: string) =>
    ({ 'image/jpeg': 'jpg', 'image/png': 'png' })[type],
  IMAGE_MAX_BYTES: 4 * 1024 * 1024,
  IMMUTABLE_CACHE: 'immutable',
}));

const mockFindUser = jest.fn<(...args: unknown[]) => Promise<unknown>>();
const mockFindAccount = jest.fn<(...args: unknown[]) => Promise<unknown>>();
const mockUpdateUser = jest.fn<(...args: unknown[]) => Promise<unknown>>(
  async () => ({})
);
jest.mock('@/lib/db/prisma', () => ({
  prisma: {
    user: {
      findUnique: (...args: unknown[]) => mockFindUser(...args),
      update: (...args: unknown[]) => mockUpdateUser(...args),
    },
    account: {
      findFirst: (...args: unknown[]) => mockFindAccount(...args),
    },
  },
}));

import { copyFacebookAvatar, deleteAvatarFile } from '@/lib/auth/avatar';

const FACEBOOK_LINK =
  'https://platform-lookaside.fbsbx.com/platform/profilepic/?asid=1&height=50';
const CDN_URL = 'https://scontent.xx.fbcdn.net/v/photo.jpg';

const mockFetch = jest.fn<typeof fetch>();
global.fetch = mockFetch;

function pictureResponses(isSilhouette = false) {
  mockFetch
    .mockResolvedValueOnce(
      new Response(
        JSON.stringify({ data: { url: CDN_URL, is_silhouette: isSilhouette } })
      )
    )
    .mockResolvedValueOnce(
      new Response(new Uint8Array([0xff, 0xd8, 0xff]), {
        headers: { 'content-type': 'image/jpeg' },
      })
    );
}

describe('copyFacebookAvatar', () => {
  beforeEach(() => {
    mockFetch.mockReset();
    mockFindAccount.mockResolvedValue({ accessToken: 'token' });
    jest.spyOn(console, 'warn').mockImplementation(() => {});
  });

  it('replaces a Facebook link with a stored copy', async () => {
    mockFindUser.mockResolvedValue({ image: FACEBOOK_LINK });
    pictureResponses();

    await copyFacebookAvatar('u1');

    const [graphUrl, init] = mockFetch.mock.calls[0];
    expect(String(graphUrl)).toContain('/me/picture?width=200&height=200');
    expect(init?.headers).toEqual({ Authorization: 'Bearer token' });
    expect(mockFetch.mock.calls[1][0]).toBe(CDN_URL);

    const key = mockUpload.mock.calls[0][0] as string;
    expect(key).toMatch(/^avatars\/.+\.jpg$/);
    expect(mockUpdateUser).toHaveBeenCalledWith({
      where: { id: 'u1' },
      data: { image: `/api/files/${key}` },
    });
  });

  it('gives a user with no photo their Facebook photo', async () => {
    mockFindUser.mockResolvedValue({ image: null });
    pictureResponses();

    await copyFacebookAvatar('u1');

    expect(mockUpdateUser).toHaveBeenCalled();
  });

  it('keeps a Google photo or an earlier copy', async () => {
    for (const image of [
      'https://lh3.googleusercontent.com/a/x',
      '/api/files/avatars/a.jpg',
    ]) {
      mockFindUser.mockResolvedValue({ image });
      await copyFacebookAvatar('u1');
    }
    expect(mockFetch).not.toHaveBeenCalled();
    expect(mockUpdateUser).not.toHaveBeenCalled();
  });

  it('does nothing without a Facebook link on the account', async () => {
    mockFindUser.mockResolvedValue({ image: null });
    mockFindAccount.mockResolvedValue(null);

    await copyFacebookAvatar('u1');

    expect(mockFetch).not.toHaveBeenCalled();
  });

  it('skips the default silhouette', async () => {
    mockFindUser.mockResolvedValue({ image: FACEBOOK_LINK });
    pictureResponses(true);

    await copyFacebookAvatar('u1');

    expect(mockUpload).not.toHaveBeenCalled();
    expect(mockUpdateUser).not.toHaveBeenCalled();
  });

  it('never throws when Facebook fails', async () => {
    mockFindUser.mockResolvedValue({ image: FACEBOOK_LINK });
    mockFetch.mockRejectedValueOnce(new Error('timeout'));

    await expect(copyFacebookAvatar('u1')).resolves.toBeUndefined();
    expect(mockUpdateUser).not.toHaveBeenCalled();
  });

  it('refuses a file that is not an image', async () => {
    mockFindUser.mockResolvedValue({ image: FACEBOOK_LINK });
    mockFetch
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ data: { url: CDN_URL } }))
      )
      .mockResolvedValueOnce(
        new Response('<html>', { headers: { 'content-type': 'text/html' } })
      );

    await copyFacebookAvatar('u1');

    expect(mockUpload).not.toHaveBeenCalled();
  });
});

describe('deleteAvatarFile', () => {
  it('deletes only stored avatar copies', async () => {
    await deleteAvatarFile('/api/files/avatars/a.jpg');
    await deleteAvatarFile('/api/files/products/p.jpg');
    await deleteAvatarFile('https://lh3.googleusercontent.com/a/x');
    await deleteAvatarFile(null);

    expect(mockDelete.mock.calls).toEqual([['avatars/a.jpg']]);
  });
});
