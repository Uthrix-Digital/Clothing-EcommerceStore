import type { Locale } from './locales';
import type { Messages } from './messages';

// Type-checks translation keys: t('header.cart') fails typecheck if the key
// is not in messages/en.
declare module 'next-intl' {
  interface AppConfig {
    Locale: Locale;
    Messages: Messages;
  }
}
