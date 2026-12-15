'use client';

import { useTranslations } from 'next-intl';
import { useConsent, writeConsent } from '@/features/analytics/consent';
import { setTrackingConsent } from '@/features/analytics/track';

// On the privacy policy: forget the cookie choice so the banner asks again.
// Trackers already loaded on this page stop sending until the new answer.
const CookieSettingsButton = () => {
  const t = useTranslations('consent');
  const consent = useConsent();

  const reset = () => {
    setTrackingConsent(false);
    writeConsent(null);
  };

  return (
    <p>
      {t.rich('current', {
        choice:
          consent === 'granted'
            ? t('granted')
            : consent === 'denied'
              ? t('denied')
              : t('notChosen'),
        strong: (chunks) => <strong>{chunks}</strong>,
      })}{' '}
      {consent && (
        <button
          type='button'
          onClick={reset}
          className='font-semibold text-brand-teal underline-offset-2 hover:underline'
        >
          {t('change')}
        </button>
      )}
    </p>
  );
};

export default CookieSettingsButton;
