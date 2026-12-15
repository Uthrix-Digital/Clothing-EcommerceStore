'use client';

import { useTranslations } from 'next-intl';
import { Link, usePathname } from '@/i18n/navigation';
import { Cookie } from 'lucide-react';
import {
  isGaEnabled,
  isGtmEnabled,
  isPixelEnabled,
  isTrackingEnabled,
} from '@/config/analytics';
import { useConsent, writeConsent } from '@/features/analytics/consent';
import { isTrackedPath } from '@/features/analytics/constants';
import { setTrackingConsent } from '@/features/analytics/track';

// What the visitor is agreeing to: only the trackers that are configured
const OPTIONAL_USES = [
  (isGaEnabled || isGtmEnabled) && 'ga',
  isPixelEnabled && 'pixel',
].filter(Boolean) as ('ga' | 'pixel')[];

// Asks once (the answer is kept for a year) before the Facebook Pixel,
// Google Analytics and Google Tag Manager may load. Essential cookies (bag,
// sign-in) don't need consent and are always set. Shown only when a tracker
// is configured. "Change cookie choice" on the privacy policy clears the
// answer to ask again.
const ConsentBanner = () => {
  const t = useTranslations('consent');
  const pathname = usePathname();
  const consent = useConsent();

  if (!isTrackingEnabled || consent !== null || !isTrackedPath(pathname)) {
    return null;
  }

  const answer = (granted: boolean) => {
    writeConsent(granted ? 'granted' : 'denied');
    setTrackingConsent(granted);
  };

  return (
    <div
      role='region'
      aria-label={t('region')}
      className='fixed inset-x-0 bottom-0 z-[55] border-t border-brand-line bg-white pb-safe shadow-[0_-8px_30px_rgba(0,0,0,0.12)] animate-in fade-in slide-in-from-bottom-4 md:inset-x-auto md:bottom-4 md:left-4 md:max-w-md md:rounded-2xl md:border md:pb-0'
    >
      <div className='flex flex-col gap-3 p-4'>
        <div className='flex gap-3'>
          <Cookie className='mt-0.5 size-5 shrink-0 text-brand-teal' />
          <p className='text-sm leading-snug text-brand-body'>
            {t('intro')}{' '}
            {t('withOk', {
              uses: OPTIONAL_USES.map((use) => t(use)).join(t('and')),
            })}{' '}
            <Link
              href='/privacy-policy#cookies'
              className='font-semibold text-brand-teal hover:underline'
            >
              {t('policy')}
            </Link>
          </p>
        </div>
        <div className='flex gap-2 sm:justify-end'>
          <button
            type='button'
            onClick={() => answer(false)}
            className='h-10 flex-1 rounded-full border-2 border-brand-teal px-5 text-sm font-bold text-brand-teal sm:flex-none'
          >
            {t('decline')}
          </button>
          <button
            type='button'
            onClick={() => answer(true)}
            className='h-10 flex-1 rounded-full bg-brand-teal px-5 text-sm font-bold text-white sm:flex-none'
          >
            {t('accept')}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ConsentBanner;
