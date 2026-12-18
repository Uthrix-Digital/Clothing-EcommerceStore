// The shopper's remembered language (LOCALE_COOKIE) is acted on by proxy.ts
// only for real page loads: a URL typed, a link from Google or WhatsApp, a
// reload. Client-side navigations and prefetches must never read or write it.
//
// Why: Next prefetches every link on screen, including the language
// switcher's link to the other language. When a prefetch of /si/x was allowed
// to remember Sinhala, an English shopper's next click on an English link was
// redirected to Sinhala, and redirects answered to prefetches sat in the
// router cache and sent later clicks to the wrong language. In-app links
// already carry the language (Link from @/i18n/navigation), so client
// navigations need no redirect.
import {
  DEFAULT_LOCALE,
  isLocale,
  localePath,
  splitLocalePath,
  type Locale,
} from './locales';

type RequestLike = {
  method: string;
  headers: Pick<Headers, 'get'>;
};

// A top-level page load by the browser, not a fetch, prefetch or RSC request
export function isPageLoad({ method, headers }: RequestLike): boolean {
  if (method !== 'GET' && method !== 'HEAD') return false;

  // Speculative loads (<link rel=prefetch>, speculation rules, Chrome's
  // preloading) are not the shopper's choice
  const purpose = `${headers.get('sec-purpose') ?? ''} ${headers.get('purpose') ?? ''} ${headers.get('x-purpose') ?? ''}`;
  if (/prefetch|preview|prerender/i.test(purpose)) return false;

  // Browsers say what a request is for: only `document` is a page load (App
  // Router navigations and prefetches are `empty` fetches). Next hides its
  // own RSC headers from the proxy, so without this header (browsers before
  // 2023, bots) we can't tell, and leave the language alone.
  return headers.get('sec-fetch-dest') === 'document';
}

export type LocalePreferenceStep =
  // Send the shopper to their language's URL
  | { redirectTo: string }
  // Remember the language of the URL they opened
  | { remember: Locale }
  | null;

// What proxy.ts does about the remembered language for one storefront request
// (not admin). `pathname` is the URL path, with any /si prefix.
export function localePreferenceStep(
  request: RequestLike & { pathname: string; cookie: string | undefined }
): LocalePreferenceStep {
  if (!isPageLoad(request)) return null;

  const { locale, path } = splitLocalePath(request.pathname);
  const isPrefixed = request.pathname !== path;
  const preferred = isLocale(request.cookie) ? request.cookie : undefined;

  // An English URL opened by a shopper who picked Sinhala
  if (!isPrefixed && preferred && preferred !== DEFAULT_LOCALE) {
    return { redirectTo: localePath(preferred, request.pathname) };
  }

  // A Sinhala URL opened (a shared link, say) remembers Sinhala. English is
  // remembered by the switcher, since English URLs redirect while Sinhala is
  // remembered.
  if (isPrefixed && preferred !== locale) return { remember: locale };

  return null;
}
