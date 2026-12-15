import { hasLocale } from 'next-intl';
import { getRequestConfig } from 'next-intl/server';
import { businessConfig } from '@/config/business';
import { routing } from './routing';
import { loadMessages } from './messages';

// next-intl's per-request config. The locale comes from setRequestLocale()
// in app/[locale]/layout.tsx, or from the header proxy.ts sets (server
// actions); anything else, such as the admin, is English.
export default getRequestConfig(async ({ requestLocale }) => {
  const requested = await requestLocale;
  const locale = hasLocale(routing.locales, requested)
    ? requested
    : routing.defaultLocale;

  return {
    locale,
    messages: await loadMessages(locale),
    timeZone: businessConfig.timeZone,
  };
});
