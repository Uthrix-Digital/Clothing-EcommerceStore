import { isPageLoad, localePreferenceStep } from '../preference';

const page = { 'sec-fetch-dest': 'document', 'sec-fetch-mode': 'navigate' };
// What the App Router sends for a client-side navigation
const clientNav = { 'sec-fetch-dest': 'empty', rsc: '1' };
// What it sends when it prefetches a link on screen
const prefetch = {
  'sec-fetch-dest': 'empty',
  rsc: '1',
  'next-router-prefetch': '1',
};

function req(
  pathname: string,
  headers: Record<string, string>,
  cookie?: string,
  method = 'GET'
) {
  return { method, headers: new Headers(headers), pathname, cookie };
}

describe('isPageLoad', () => {
  it('accepts a browser page load', () => {
    expect(isPageLoad(req('/', page))).toBe(true);
  });

  it('rejects client navigations, prefetches and other fetches', () => {
    expect(isPageLoad(req('/', clientNav))).toBe(false);
    expect(isPageLoad(req('/', prefetch))).toBe(false);
    expect(isPageLoad(req('/', { 'sec-fetch-dest': 'image' }))).toBe(false);
  });

  it('rejects speculative document loads', () => {
    expect(isPageLoad(req('/', { ...page, 'sec-purpose': 'prefetch' }))).toBe(
      false
    );
    expect(
      isPageLoad(req('/', { ...page, 'sec-purpose': 'prefetch;prerender' }))
    ).toBe(false);
    expect(isPageLoad(req('/', { purpose: 'prefetch' }))).toBe(false);
  });

  it('rejects POSTs such as server actions', () => {
    expect(isPageLoad(req('/', page, undefined, 'POST'))).toBe(false);
  });

  it('leaves the language alone when the browser does not say', () => {
    expect(isPageLoad(req('/', {}))).toBe(false);
  });
});

describe('localePreferenceStep', () => {
  it('sends a Sinhala shopper who opens an English link to Sinhala', () => {
    expect(localePreferenceStep(req('/product/x', page, 'si'))).toEqual({
      redirectTo: '/si/product/x',
    });
    expect(localePreferenceStep(req('/', page, 'si'))).toEqual({
      redirectTo: '/si',
    });
  });

  it('leaves English shoppers and new visitors on English pages', () => {
    expect(localePreferenceStep(req('/product/x', page, 'en'))).toBeNull();
    expect(localePreferenceStep(req('/product/x', page))).toBeNull();
    expect(localePreferenceStep(req('/product/x', page, 'xx'))).toBeNull();
  });

  it('remembers Sinhala when a Sinhala page is opened', () => {
    expect(localePreferenceStep(req('/si/product/x', page, 'en'))).toEqual({
      remember: 'si',
    });
    expect(localePreferenceStep(req('/si', page))).toEqual({ remember: 'si' });
    expect(localePreferenceStep(req('/si/bag', page, 'si'))).toBeNull();
  });

  // The bug: the language switcher's link to /si was prefetched on English
  // pages and switched the shopper to Sinhala on their next click
  it('never remembers a language from a prefetch or client navigation', () => {
    expect(
      localePreferenceStep(req('/si/product/x', prefetch, 'en'))
    ).toBeNull();
    expect(
      localePreferenceStep(req('/si/product/x', clientNav, 'en'))
    ).toBeNull();
  });

  it('never redirects a prefetch or client navigation', () => {
    expect(localePreferenceStep(req('/product/x', prefetch, 'si'))).toBeNull();
    expect(localePreferenceStep(req('/product/x', clientNav, 'si'))).toBeNull();
  });
});
