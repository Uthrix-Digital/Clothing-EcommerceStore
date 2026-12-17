import type { MetadataRoute } from 'next';

// robots.ts reads VERCEL_ENV when imported: load it fresh per case
function robotsFor(vercelEnv: string | undefined) {
  const saved = process.env.VERCEL_ENV;
  if (vercelEnv === undefined) delete process.env.VERCEL_ENV;
  else process.env.VERCEL_ENV = vercelEnv;
  let result: MetadataRoute.Robots | undefined;
  jest.isolateModules(() => {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    result = require('@/app/robots').default();
  });
  if (saved === undefined) delete process.env.VERCEL_ENV;
  else process.env.VERCEL_ENV = saved;
  return result!;
}

const rulesFor = (robots: MetadataRoute.Robots, agent: string) =>
  [robots.rules]
    .flat()
    .find((rule) => [rule.userAgent].flat().includes(agent));

describe('robots.txt', () => {
  it('blocks everything outside production', () => {
    expect(robotsFor('preview')).toEqual({
      rules: { userAgent: '*', disallow: '/' },
    });
    expect(robotsFor(undefined).sitemap).toBeUndefined();
  });

  it('opens the store and its images in production, but not the admin or API', () => {
    const robots = robotsFor('production');
    expect(rulesFor(robots, '*')).toMatchObject({
      allow: ['/', '/api/files/', '/api/share-image/'],
      disallow: ['/admin', '/api/'],
    });
    expect(robots.sitemap).toMatch(/\/sitemap\.xml$/);
  });

  it('lets AI search bots in and keeps AI training bots out', () => {
    const robots = robotsFor('production');
    expect(rulesFor(robots, 'OAI-SearchBot')?.allow).toContain('/');
    expect(rulesFor(robots, 'Claude-SearchBot')?.allow).toContain('/');
    expect(rulesFor(robots, 'GPTBot')).toEqual(
      expect.objectContaining({ disallow: '/' })
    );
    expect(rulesFor(robots, 'ClaudeBot')).toEqual(
      expect.objectContaining({ disallow: '/' })
    );
  });
});
