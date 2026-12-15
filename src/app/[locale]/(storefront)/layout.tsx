import Header from '@/components/layout/header';
import Footer from '@/components/layout/footer';
import { FloatingLanguageSwitcher } from '@/components/layout/language-switcher';
import MobileTabBar from '@/components/mobile/mobile-tab-bar';
import BackToTop from '@/components/shared/back-to-top';
import SeasonalSnowfall from '@/components/shared/snowfall';
import WatchlistRoot from '@/features/watchlist/components/watchlist-root';
import InstallPrompt from '@/features/pwa/components/install-prompt';

export default function StorefrontLayout({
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
        <InstallPrompt />
        <SeasonalSnowfall />
      </div>
    </WatchlistRoot>
  );
}
