import { NextIntlClientProvider } from 'next-intl';
import { getMessages, setRequestLocale } from 'next-intl/server';
import { SpeedInsights } from '@vercel/speed-insights/next';
import { DEFAULT_LOCALE, LOCALE_TAGS } from '@/i18n/locales';
import { clientMessages } from '@/i18n/client-messages';
import { quicksand } from '@/lib/fonts';
import { Toaster } from '@/components/ui/toaster';
import RegisterServiceWorker from '@/components/pwa/register-sw';
import OfflineBanner from '@/features/pwa/components/offline-banner';

// Root layout of the admin, which stays in English. Shared components it
// uses (pagination, dialogs, the offline banner) read English messages.
export default async function AdminRootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  setRequestLocale(DEFAULT_LOCALE);
  const messages = await getMessages();

  return (
    <html lang={LOCALE_TAGS[DEFAULT_LOCALE]} className='font-sans'>
      <body className={`${quicksand.variable} font-sans antialiased`}>
        <NextIntlClientProvider messages={clientMessages(messages)}>
          <SpeedInsights />
          {children}
          <Toaster />
          <RegisterServiceWorker />
          <OfflineBanner />
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
