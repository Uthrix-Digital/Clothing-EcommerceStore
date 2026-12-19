import type { NextConfig } from 'next';
// Next's own list of bots that get metadata in the first HTML response
import { HTML_LIMITED_BOT_UA_RE_STRING } from 'next/dist/shared/lib/router/utils/is-bot';
import { AI_SEARCH_BOTS, AI_TRAINING_BOTS } from './src/config/crawlers';

const nextConfig: NextConfig = {
  // Inlined into the client bundle at build time. The pixel and the cookie
  // banner run in the browser, which only sees NEXT_PUBLIC_* vars otherwise.
  // Public by nature: Meta's and Google's snippets put the IDs in every page.
  env: {
    NEXT_FB_PIXEL_ID: process.env.NEXT_FB_PIXEL_ID ?? '',
    NEXT_GA_MEASUREMENT_ID: process.env.NEXT_GA_MEASUREMENT_ID ?? '',
    NEXT_GTM_ID: process.env.NEXT_GTM_ID ?? '',
  },
  // Next streams each page's <title> and meta tags after the page starts,
  // except to the bots in this list, which get them up front because they
  // don't run JavaScript. Next's list has no AI crawlers: add them, or they
  // read pages without titles and descriptions.
  htmlLimitedBots: new RegExp(
    [
      HTML_LIMITED_BOT_UA_RE_STRING,
      ...AI_SEARCH_BOTS,
      ...AI_TRAINING_BOTS,
    ].join('|'),
    'i'
  ),
  experimental: {
    // Product image uploads (features/products/actions.ts) allow 4 MB files
    serverActions: { bodySizeLimit: '5mb' },
    // Offline detection for useOffline() (features/pwa/use-offline.ts).
    // A navigation or server action that fails for lack of network waits
    // and retries once the connection is back.
    useOffline: true,
  },
  images: {
    remotePatterns: [
      {
        // Legacy UploadThing images. Remove once scripts/migrate-uploadthing.mjs
        // has run on every Neon branch (no utfs.io/ufs.sh URLs left).
        protocol: 'https',
        hostname: 'utfs.io',
        port: '',
      },
      {
        protocol: 'https',
        hostname: '*.ufs.sh',
        port: '',
      },
      {
        // Google profile pictures (User.image for Google sign-ins)
        protocol: 'https',
        hostname: 'lh3.googleusercontent.com',
        port: '',
      },
    ],
  },
  // The cart was renamed to "bag"; keep old links and bookmarks working
  async redirects() {
    return [
      { source: '/cart', destination: '/bag', permanent: true },
      // The store had Sinhala pages under /si until Dec 2026: old links
      // (search results, shares) open the same page in English
      { source: '/si', destination: '/', permanent: true },
      { source: '/si/:path*', destination: '/:path*', permanent: true },
    ];
  },
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
        ],
      },
      {
        // The PWA service worker: always revalidated so a new version is
        // picked up on the next visit, and limited to same-origin scripts
        source: '/sw.js',
        headers: [
          {
            key: 'Content-Type',
            value: 'application/javascript; charset=utf-8',
          },
          {
            key: 'Cache-Control',
            value: 'no-cache, no-store, must-revalidate',
          },
          {
            key: 'Content-Security-Policy',
            value: "default-src 'self'; script-src 'self'",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
