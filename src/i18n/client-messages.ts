import type { Messages } from './messages';

// Namespaces that client components read with useTranslations(). Only these
// are sent to the browser; the rest (metadata, long page copy, emails) stay
// on the server, so the page's payload stays small.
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
] as const satisfies readonly (keyof Messages)[];

type ClientMessages = Pick<Messages, (typeof CLIENT_NAMESPACES)[number]>;

export function clientMessages(messages: Messages): ClientMessages {
  return Object.fromEntries(
    CLIENT_NAMESPACES.map((ns) => [ns, messages[ns]])
  ) as ClientMessages;
}
