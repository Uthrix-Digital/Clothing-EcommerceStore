import type { Metadata, Viewport } from 'next';
import '@/assets/styles/globals.css';
import { siteConfig } from '@/config/site';
import { BRAND_THEME_COLOR } from '@/config/pwa';
import { baseOpenGraph, isIndexableDeploy, noIndex } from '@/lib/metadata';

export const metadata: Metadata = {
  title: {
    template: `%s | ${siteConfig.name}`,
    default: siteConfig.name,
  },
  description: siteConfig.description,
  applicationName: siteConfig.name,
  metadataBase: new URL(siteConfig.url),
  // The share image is app/opengraph-image.tsx. No og:url here: every page
  // would inherit it and share as the home page.
  openGraph: baseOpenGraph,
  twitter: { card: 'summary_large_image' },
  // Previews and local runs stay out of search results (robots.txt too)
  ...(!isIndexableDeploy && { robots: noIndex }),
  // Search Console / Bing Webmaster Tools ownership checks (HTML tag method)
  verification: {
    google: process.env.GOOGLE_SITE_VERIFICATION || undefined,
    other: process.env.BING_SITE_VERIFICATION
      ? { 'msvalidate.01': process.env.BING_SITE_VERIFICATION }
      : undefined,
  },
  // Home-screen app on iOS (the manifest covers Android and desktop)
  appleWebApp: {
    capable: true,
    title: siteConfig.name,
    statusBarStyle: 'default',
  },
};

export const viewport: Viewport = {
  themeColor: BRAND_THEME_COLOR,
  // Lets the installed app draw under the notch; pages pad with
  // env(safe-area-inset-*) where needed. Pinch zoom stays enabled.
  viewportFit: 'cover',
};

// The <html> element is rendered by the two root layouts below this one:
// app/[locale]/layout.tsx (the store, in English or Sinhala) and
// app/(admin)/layout.tsx (the admin, English only). This layout only holds
// the metadata both share.
export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return children;
}
