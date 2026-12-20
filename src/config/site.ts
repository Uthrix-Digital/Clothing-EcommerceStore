// Public origin of this deployment. NEXT_PUBLIC_SERVER_URL wins when set.
// Otherwise, on Vercel, use the URL Vercel gives the deployment (the
// production domain, or the branch URL on previews), so links never point at
// localhost or an empty host. NEXT_PUBLIC_VERCEL_* are inlined by Next.js, so
// this resolves the same on the server and in the browser.
function resolveSiteUrl() {
  if (process.env.NEXT_PUBLIC_SERVER_URL) {
    return process.env.NEXT_PUBLIC_SERVER_URL.replace(/\/+$/, '');
  }

  const vercelHost =
    process.env.NEXT_PUBLIC_VERCEL_ENV === 'production'
      ? process.env.NEXT_PUBLIC_VERCEL_PROJECT_PRODUCTION_URL
      : (process.env.NEXT_PUBLIC_VERCEL_BRANCH_URL ??
        process.env.NEXT_PUBLIC_VERCEL_URL);

  return vercelHost ? `https://${vercelHost}` : 'http://localhost:3000';
}

// Store identity and contact details, used across the app (metadata, header,
// footer, contact/legal pages, emails). Name, description and URL can be
// overridden per environment with the NEXT_PUBLIC_* env vars.
export const siteConfig = {
  name: process.env.NEXT_PUBLIC_APP_NAME || 'Ritazzo',
  // Meta description for pages without their own: 120-160 characters,
  // naming what the store sells and where (search snippets, share cards).
  description:
    process.env.NEXT_PUBLIC_APP_DESCRIPTION ||
    'Shop toys and thoughtful gifts for babies and kids online at Ritazzo. Island-wide delivery across Sri Lanka, cash on delivery or bank transfer, easy returns.',
  tagline: 'Little things, big joy.',
  url: resolveSiteUrl(),
  // Where the store delivers (SEO copy, structured data, llms.txt)
  country: { name: 'Sri Lanka', code: 'LK' },
  // Online-only store: no physical address.
  contact: {
    email: 'hello@Ritazzo.lk',
    phone: '0725480084',
    hours: {
      days: 'Monday to Sunday',
      time: '8.00am - 6.00pm',
    },
  },
  // Profile URLs only (footer icons and the store's sameAs in JSON-LD).
  // Leave a network empty ('') to hide it: a link to a network's home page
  // says nothing about the store. No tracking parameters.
  socials: {
    instagram: 'https://www.instagram.com/tinyfelts.lk/',
    facebook: 'https://www.facebook.com/share/1A5UKnDeA8/',
    pinterest: '',
  },
} as const;

export type SiteConfig = typeof siteConfig;

export const emailHref = `mailto:${siteConfig.contact.email}`;
export const phoneHref = `tel:${siteConfig.contact.phone.replace(/[^\d+]/g, '')}`;
