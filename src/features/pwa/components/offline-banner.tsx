'use client';

import { WifiOff } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useIsOffline } from '@/features/pwa/use-offline';

// A slim notice across the top of every page while the connection is down.
// Next keeps retrying, so pages and actions carry on once it is back.
const OfflineBanner = () => {
  const t = useTranslations('pwa');
  const offline = useIsOffline();

  return (
    <div role='status' aria-live='polite'>
      {offline && (
        <div className='fixed inset-x-0 top-0 z-[60] bg-brand-ink pt-safe text-white animate-in fade-in slide-in-from-top-2'>
          <p className='flex items-center justify-center gap-2 px-4 py-2 text-sm font-semibold'>
            <WifiOff className='size-4 shrink-0' />
            {t('offline')}
          </p>
        </div>
      )}
    </div>
  );
};

export default OfflineBanner;
