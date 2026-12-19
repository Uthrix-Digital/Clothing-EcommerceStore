import { Suspense } from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { hasLocale, NextIntlClientProvider } from 'next-intl';
import {
  getMessages,
  getTranslations,
  setRequestLocale,
} from 'next-intl/server';
import { SpeedInsights } from '@vercel/speed-insights/next';
import { routing } from '@/i18n/routing';
import { LOCALE_TAGS, OG_LOCALES } from '@/i18n/locales';
import { clientMessages } from '@/i18n/client-messages';
import { notoSansSinhala, archivo } from '@/lib/fonts';
import { baseOpenGraph } from '@/lib/metadata';
import { siteConfig } from '@/config/site';
import { cn } from '@/lib/utils';
import { Toaster } from '@/components/ui/toaster';
import RegisterServiceWorker from '@/components/pwa/register-sw';
import OfflineBanner from '@/features/pwa/components/offline-banner';
import PageViews from '@/features/analytics/components/page-views';
import ConsentBanner from '@/features/analytics/components/consent-banner';
import JsonLd from '@/components/shared/json-ld';
import { organizationJsonLd, websiteJsonLd } from '@/lib/structured-data';

type Props = {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
};

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) return {};
  const t = await getTranslations({ locale, namespace: 'meta' });

  return {
    description: t('siteDescription', { name: siteConfig.name }),
    openGraph: {
      ...baseOpenGraph,
      locale: OG_LOCALES[locale],
      alternateLocale: routing.locales
        .filter((l) => l !== locale)
        .map((l) => OG_LOCALES[l]),
    },
  };
}

// Root layout of the store (storefront, checkout, account, auth) in English
// or Sinhala. The admin has its own root layout in app/(admin).
export default async function LocaleLayout({ children, params }: Props) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const messages = await getMessages();

  return (
    // `store`: the storefront's square corners and paper background
    // (globals.css). The admin has its own root layout without it.
    <html lang={LOCALE_TAGS[locale]} className='store font-sans'>
      <body
        className={cn(
          archivo.variable,
          // Sinhala pages only: English pages never load this font (the
          // switcher's "සිං" label has its own 1 KB subset, sinhalaLabel)
          locale === 'si' && notoSansSinhala.variable,
          'font-sans antialiased'
        )}
      >
        <NextIntlClientProvider messages={clientMessages(messages)}>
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
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
