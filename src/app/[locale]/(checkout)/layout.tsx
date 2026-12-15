import type { Metadata } from 'next';
import { noIndex } from '@/lib/metadata';
import Header from '@/components/layout/header';
import Footer from '@/components/layout/footer';
import { FloatingLanguageSwitcher } from '@/components/layout/language-switcher';

// Checkout steps and orders are personal: keep them out of search results.
export const metadata: Metadata = { robots: noIndex };

// Checkout is a focused flow: on phones there is no tab bar and no footer,
// only the header and the current step.
export default function CheckoutLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className='flex min-h-dvh flex-col pb-safe md:pb-0'>
      <Header />
      <main className='flex-1'>{children}</main>
      <div className='hidden md:block'>
        <Footer />
      </div>
      <FloatingLanguageSwitcher tabBar={false} />
    </div>
  );
}
