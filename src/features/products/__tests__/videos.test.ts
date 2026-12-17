import { describe, expect, it } from '@jest/globals';
import {
  clockDuration,
  gallerySlides,
  isoDuration,
  looksLikeVideo,
  parseProductVideos,
  productVideosSchema,
  videoFileUrls,
} from '@/features/products/videos';

const video = {
  url: '/api/files/products/0b1c.mp4',
  poster: '/api/files/products/0b1c.jpg',
  duration: 18,
  width: 720,
  height: 720,
  uploadedAt: '2026-12-17T10:00:00.000Z',
};

describe('parseProductVideos', () => {
  it('keeps valid clips and drops the rest', () => {
    expect(parseProductVideos([video, { url: 'x' }, null])).toEqual([video]);
    expect(parseProductVideos('nope')).toEqual([]);
    expect(parseProductVideos(null)).toEqual([]);
  });

  it('only accepts files stored under products/', () => {
    expect(
      parseProductVideos([{ ...video, url: 'https://evil.example/a.mp4' }])
    ).toEqual([]);
    expect(
      parseProductVideos([{ ...video, url: '/api/files/blog/../a.mp4' }])
    ).toEqual([]);
  });
});

describe('productVideosSchema', () => {
  it('refuses repeats and more than three clips', () => {
    expect(productVideosSchema.safeParse([video, video]).success).toBe(false);
    const many = [1, 2, 3, 4].map((n) => ({
      ...video,
      url: `/api/files/products/v${n}.mp4`,
    }));
    expect(productVideosSchema.safeParse(many).success).toBe(false);
    expect(productVideosSchema.safeParse(many.slice(0, 3)).success).toBe(true);
  });
});

describe('videoFileUrls', () => {
  it('lists each clip and its cover', () => {
    expect(videoFileUrls([video])).toEqual([video.url, video.poster]);
  });
});

describe('durations', () => {
  it('formats ISO 8601 and clock durations', () => {
    expect(isoDuration(0)).toBe('PT0S');
    expect(isoDuration(18)).toBe('PT18S');
    expect(isoDuration(60)).toBe('PT1M');
    expect(isoDuration(75.4)).toBe('PT1M15S');
    expect(clockDuration(8)).toBe('0:08');
    expect(clockDuration(75)).toBe('1:15');
  });
});

describe('looksLikeVideo', () => {
  const mp4 = new Uint8Array([0, 0, 0, 0x20, 0x66, 0x74, 0x79, 0x70, 0x69]);
  const webm = new Uint8Array([0x1a, 0x45, 0xdf, 0xa3, 0x01]);
  it('checks the first bytes against the declared type', () => {
    expect(looksLikeVideo(mp4, 'video/mp4')).toBe(true);
    expect(looksLikeVideo(webm, 'video/webm')).toBe(true);
    expect(looksLikeVideo(webm, 'video/mp4')).toBe(false);
    expect(looksLikeVideo(mp4, 'video/webm')).toBe(false);
    expect(
      looksLikeVideo(new TextEncoder().encode('<html>'), 'video/mp4')
    ).toBe(false);
  });
});

describe('gallerySlides', () => {
  const pink = { name: 'Pink', hex: '#ff00aa', images: ['/p.jpg'] };
  it('puts clips after every photo, colour photos included', () => {
    expect(
      gallerySlides(['/a.jpg', '/b.jpg'], [pink], [video]).map((s) => s.src)
    ).toEqual(['/a.jpg', '/b.jpg', '/p.jpg', video.url]);
  });
  it('is just the photos without clips', () => {
    expect(gallerySlides(['/a.jpg'], [], [])).toEqual([
      { type: 'image', src: '/a.jpg' },
    ]);
  });
});
