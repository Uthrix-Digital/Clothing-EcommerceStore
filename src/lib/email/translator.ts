import { createTranslator } from 'next-intl';
import { isLocale, type Locale } from '@/i18n/locales';
import en from '@/i18n/messages/en/email.json';
import si from '@/i18n/messages/si/email.json';

// Email text in a given language. Plain next-intl (no request needed), so it
// works in templates, in `npm run email` previews and when an admin's action
// sends a customer's receipt.
const EMAIL_MESSAGES: Record<Locale, typeof en> = { en, si };

export function emailTranslator(locale: string) {
  const lang: Locale = isLocale(locale) ? locale : 'en';
  return createTranslator({
    locale: lang,
    messages: { email: EMAIL_MESSAGES[lang] },
    namespace: 'email',
  });
}

export type EmailTranslator = ReturnType<typeof emailTranslator>;
