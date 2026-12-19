import type { Messages } from './messages';

// Message namespaces that client components read with useTranslations().
// Only these are sent to the browser; the rest (metadata, long page copy,
// emails) stay on the server, so the page's payload stays small. An entry can
// be a whole namespace ('bag') or one part of it ('home.carousel').
// __tests__/client-messages.test.ts fails when a 'use client' file reads a
// namespace that is not listed here.
export const CLIENT_NAMESPACES = [
  'common',
  'header',
  'product',
  'bag',
  'checkout',
  'orders',
  'auth',
  'account',
  'search',
  'pwa',
  'consent',
  'watchlist',
  'reviews',
  'validation',
  'contact',
  'home.carousel',
  'home.grid',
  'home.hero',
  'home.newThisWeek',
  'home.collections',
  'home.newsletter',
  'home.testimonials',
] as const;

type Tree = { [key: string]: string | Tree };

export function clientMessages(messages: Messages): Tree {
  const picked: Tree = {};
  for (const path of CLIENT_NAMESPACES) {
    const keys = path.split('.');
    let from = messages as unknown as Tree;
    let to = picked;
    keys.forEach((key, i) => {
      const value = from?.[key];
      if (value === undefined) return;
      if (i === keys.length - 1) {
        to[key] = value;
      } else {
        to[key] = (to[key] as Tree) ?? {};
        to = to[key] as Tree;
        from = value as Tree;
      }
    });
  }
  return picked;
}

/** True when a useTranslations() namespace is covered by CLIENT_NAMESPACES. */
export function isClientNamespace(namespace: string): boolean {
  return CLIENT_NAMESPACES.some(
    (path) => namespace === path || namespace.startsWith(`${path}.`)
  );
}
