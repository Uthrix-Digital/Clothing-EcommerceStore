// Browser-only module: import it from client components only.
//
// The one way to send a store event: it goes to every configured tracker
// (Meta Pixel, Google Analytics 4, Google Tag Manager), and only after the
// visitor accepted cookies. From server pages, render <TrackEvent> instead.
import { currencyConfig } from '@/config/currency';
import {
  StoreEvent,
  toDataLayer,
  toGa,
  toPixel,
} from '@/features/analytics/events';
import { ensureGa, gaEvent, setGaConsent } from '@/features/analytics/ga';
import { ensureGtm, gtmPush, setGtmConsent } from '@/features/analytics/gtm';
import { setPixelConsent, trackPixel } from '@/features/analytics/pixel';

export type { StoreEvent, StoreItem } from '@/features/analytics/events';

export function track(event: StoreEvent) {
  const pixel = toPixel(event);
  if (pixel) {
    trackPixel(
      pixel.event,
      pixel.params,
      pixel.eventID ? { eventID: pixel.eventID } : undefined
    );
  }

  const ga = toGa(event, currencyConfig.code);
  if (ga) gaEvent(ga.name, ga.params);
  else ensureGa();

  const entry = toDataLayer(event, currencyConfig.code);
  if (entry) gtmPush(entry);
  else ensureGtm();
}

// The visitor answered the banner, or changed their answer
export function setTrackingConsent(granted: boolean) {
  setPixelConsent(granted);
  setGaConsent(granted);
  setGtmConsent(granted);
}
