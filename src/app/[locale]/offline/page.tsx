import type { Metadata } from 'next';
import Image from 'next/image';
import { WifiOff } from 'lucide-react';
import { siteConfig } from '@/config/site';
import RetryButton from '@/components/pwa/retry-button';

// Shown by the service worker (public/sw.js) when a page can't load. It is
// precached at install, so it must stay static: no DB, session or cookies.
export const dynamic = 'force-static';

export const metadata: Metadata = {
  title: "You're offline",
  robots: { index: false, follow: false },
};

const OfflinePage = () => {
  return (
    <main className='flex min-h-dvh flex-col items-center justify-center gap-8 px-6 pb-[env(safe-area-inset-bottom)] pt-[env(safe-area-inset-top)] text-center'>
      <Image
        src='/images/brand/logo.svg'
        alt={`${siteConfig.name} logo`}
        width={792}
        height={201}
        preload
        unoptimized
        className='h-12 w-auto'
      />
      <div className='flex size-20 items-center justify-center rounded-full bg-brand-teal-soft'>
        <WifiOff className='size-9 text-brand-teal' />
      </div>
      <div className='flex max-w-sm flex-col gap-3'>
        <h1 className='font-heading text-3xl font-bold text-brand-ink'>
          You&apos;re offline
        </h1>
        <p className='leading-relaxed text-brand-body'>
          We can&apos;t reach the store right now. Check your connection and try
          again. Your bag is saved.
        </p>
      </div>
      <RetryButton />
    </main>
  );
};

export default OfflinePage;
