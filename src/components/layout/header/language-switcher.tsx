'use client';

import { useSearchParams } from 'next/navigation';
import { useLocale, useTranslations } from 'next-intl';
import { Link, usePathname } from '@/i18n/navigation';
import {
  LOCALES,
  LOCALE_COOKIE,
  LOCALE_COOKIE_MAX_AGE,
  LOCALE_NAMES,
  LOCALE_SHORT_NAMES,
  LOCALE_TAGS,
  type Locale,
} from '@/i18n/locales';
import { cn } from '@/lib/utils';

// Remembered so English links lead back to the shopper's pick (proxy.ts)
function rememberLocale(locale: Locale) {
  document.cookie = `${LOCALE_COOKIE}=${locale}; path=/; max-age=${LOCALE_COOKIE_MAX_AGE}; samesite=lax`;
}

// EN | සිං pill in the header. Each side is a real link to the same page in
// that language (same filters and query), so it works without JavaScript and
// search engines can follow it.
const LanguageSwitcher = ({ className }: { className?: string }) => {
  const t = useTranslations('header');
  const current = useLocale();
  const pathname = usePathname();
  const query = useSearchParams().toString();
  const href = query ? `${pathname}?${query}` : pathname;

  return (
    <nav
      aria-label={t('language')}
      className={cn(
        'flex h-10 shrink-0 items-center rounded-full border border-brand-line bg-white p-1 md:h-11',
        className
      )}
    >
      {LOCALES.map((locale) => {
        const active = locale === current;
        return (
          <Link
            key={locale}
            href={href}
            locale={locale}
            lang={LOCALE_TAGS[locale]}
            hrefLang={LOCALE_TAGS[locale]}
            aria-current={active ? 'true' : undefined}
            aria-label={
              active
                ? LOCALE_NAMES[locale]
                : t('switchTo', { language: LOCALE_NAMES[locale] })
            }
            // A full page load is not needed: the layout re-renders in the
            // new language on client navigation
            onClick={() => rememberLocale(locale)}
            scroll={false}
            className={cn(
              'flex h-full min-w-9 items-center justify-center rounded-full px-2.5 text-xs font-bold transition-colors',
              active
                ? 'bg-brand-teal text-white'
                : 'text-brand-navy hover:text-brand-teal'
            )}
          >
            {LOCALE_SHORT_NAMES[locale]}
          </Link>
        );
      })}
    </nav>
  );
};

export default LanguageSwitcher;
