'use client';
import { useConsent, writeConsent } from '@/features/analytics/consent';
import { setTrackingConsent } from '@/features/analytics/track';

// On the privacy policy: forget the cookie choice so the banner asks again.
// Trackers already loaded on this page stop sending until the new answer.
const CookieSettingsButton = () => {
  const consent = useConsent();

  const reset = () => {
    setTrackingConsent(false);
    writeConsent(null);
  };

  return (
    <p>
      {'Your current choice: '}
      <strong>
        {consent === 'granted'
          ? 'optional cookies allowed'
          : consent === 'denied'
            ? 'optional cookies declined'
            : 'not chosen yet'}
      </strong>
      .{' '}
      {consent && (
        <button
          type='button'
          onClick={reset}
          className='font-semibold text-brand-teal underline-offset-2 hover:underline'
        >
          Change cookie choice
        </button>
      )}
    </p>
  );
};

export default CookieSettingsButton;
