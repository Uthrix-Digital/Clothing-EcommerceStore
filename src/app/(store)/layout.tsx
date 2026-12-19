import { Suspense } from 'react';
import type { Metadata } from 'next';
import { SpeedInsights } from '@vercel/speed-insights/next';
import { archivo } from '@/lib/fonts';
import { Toaster } from '@/components/ui/toaster';
import RegisterServiceWorker from '@/components/pwa/register-sw';
import OfflineBanner from '@/features/pwa/components/offline-banner';
import PageViews from '@/features/analytics/components/page-views';
import ConsentBanner from '@/features/analytics/components/consent-banner';
import JsonLd from '@/components/shared/json-ld';
import { organizationJsonLd, websiteJsonLd } from '@/lib/structured-data';
import { siteConfig } from '@/config/site';

export const metadata: Metadata = {
  description: `Shop branded clothing for men, women and kids online at ${siteConfig.name}. Island-wide delivery across Sri Lanka, cash on delivery or bank transfer, easy returns.`,
};

// Root layout of the store (storefront, checkout, account, auth). The admin
// has its own root layout in app/(admin).
export default function StoreLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    // `store`: the storefront's square corners and paper background
    // (globals.css). The admin has its own root layout without it.
    <html lang='en-LK' className='store font-sans'>
      <body className={`${archivo.variable} font-sans antialiased`}>
        {/* Who the store is and how to search it (search engines, AI) */}
        <JsonLd data={organizationJsonLd()} />
        <JsonLd data={websiteJsonLd()} />
        <SpeedInsights />
        {children}
        <Toaster />
        <RegisterServiceWorker />
        <OfflineBanner />
        {/* Facebook Pixel + Google Analytics: load only after the visitor
            accepts cookies, and never track the admin (features/analytics) */}
        <Suspense fallback={null}>
          <PageViews />
        </Suspense>
        <ConsentBanner />
      </body>
    </html>
  );
}
