import type { MetadataRoute } from 'next';
import { siteConfig } from '@/config/site';
import { AI_SEARCH_BOTS, AI_TRAINING_BOTS } from '@/config/crawlers';
import { isIndexableDeploy } from '@/lib/metadata';

// /robots.txt. Production: everything is crawlable except the admin and the
// API; product images under /api/files stay open for image search, and
// link-preview images under /api/share-image for social crawlers.
// Checkout, account and bag pages are crawlable on purpose: they carry
// noindex, which a crawler can only see if it may fetch the page.
// Previews and local runs: nothing is crawlable.
export default function robots(): MetadataRoute.Robots {
  if (!isIndexableDeploy) {
    return { rules: { userAgent: '*', disallow: '/' } };
  }

  const site = {
    allow: ['/', '/api/files/', '/api/share-image/'],
    disallow: ['/admin', '/api/'],
  };

  return {
    rules: [
      { userAgent: '*', ...site },
      // Same access as everyone, listed so the choice is explicit
      { userAgent: AI_SEARCH_BOTS, ...site },
      { userAgent: AI_TRAINING_BOTS, disallow: '/' },
    ],
    sitemap: `${siteConfig.url}/sitemap.xml`,
  };
}
