import { splitLocalePath } from '@/i18n/locales';

// The visitor's answer to the cookie banner, kept for a year.
export const CONSENT_COOKIE = 'cookie_consent';
export const CONSENT_MAX_AGE_SECONDS = 60 * 60 * 24 * 365;

export type Consent = 'granted' | 'denied';

// Pages where the pixel never tracks and the banner never shows: the admin
// (staff browsing isn't shopper activity) and the static offline fallback.
const UNTRACKED_PREFIXES = ['/admin', '/offline'];

export function isTrackedPath(pathname: string) {
  // /si/offline is the offline page too
  const { path } = splitLocalePath(pathname);
  return !UNTRACKED_PREFIXES.some(
    (prefix) => path === prefix || path.startsWith(`${prefix}/`)
  );
}

export function parseConsent(cookieHeader: string): Consent | null {
  const match = cookieHeader.match(
    new RegExp(`(?:^|;\\s*)${CONSENT_COOKIE}=(granted|denied)(?:;|$)`)
  );
  return match ? (match[1] as Consent) : null;
}

// A Purchase is sent from the order page only this soon after the order was
// placed, so opening an old order from the order history never counts.
export const PURCHASE_WINDOW_MS = 60 * 60 * 1000;
