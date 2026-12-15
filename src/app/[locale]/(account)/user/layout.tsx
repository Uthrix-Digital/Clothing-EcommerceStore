import type { Metadata } from 'next';
import { noIndex } from '@/lib/metadata';
import Header from '@/components/layout/header';
import Footer from '@/components/layout/footer';
import { FloatingLanguageSwitcher } from '@/components/layout/language-switcher';
import MobileTabBar from '@/components/mobile/mobile-tab-bar';
import BackToTop from '@/components/shared/back-to-top';
import WatchlistRoot from '@/features/watchlist/components/watchlist-root';

// Account pages are personal: keep them out of search results.
export const metadata: Metadata = { robots: noIndex };

export default function UserLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <WatchlistRoot>
      <div className='flex min-h-dvh flex-col pb-tabbar md:pb-0'>
        <Header />
        <main className='flex-1'>{children}</main>
        <Footer />
        <MobileTabBar />
        <BackToTop />
        <FloatingLanguageSwitcher />
      </div>
    </WatchlistRoot>
  );
}
