import { SpeedInsights } from '@vercel/speed-insights/next';
import { archivo } from '@/lib/fonts';
import { Toaster } from '@/components/ui/toaster';
import RegisterServiceWorker from '@/components/pwa/register-sw';
import OfflineBanner from '@/features/pwa/components/offline-banner';

// Root layout of the admin
export default function AdminRootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang='en-LK' className='font-sans'>
      <body className={`${archivo.variable} font-sans antialiased`}>
        <SpeedInsights />
        {children}
        <Toaster />
        <RegisterServiceWorker />
        <OfflineBanner />
      </body>
    </html>
  );
}
