'use client';

import { Suspense } from 'react';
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
import { sinhalaLabel } from '@/lib/fonts';

// Fonts for the short names that the page's own font may lack: "සිං" uses a
// 1 KB subset, so English pages (no Sinhala font) can still show it
const LABEL_FONTS: Partial<Record<Locale, string>> = {
  si: sinhalaLabel.className,
};

// Remembered so English links lead back to the shopper's pick (proxy.ts)
function rememberLocale(locale: Locale) {
  document.cookie = `${LOCALE_COOKIE}=${locale}; path=/; max-age=${LOCALE_COOKIE_MAX_AGE}; samesite=lax`;
}

// EN | සිං pill. Each side is a real link to the same page in that language
// (same filters and query), so it works without JavaScript and search engines
// can follow it.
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
        'flex h-11 shrink-0 items-center rounded-full border-[3px] border-white bg-white p-0.5 shadow-soft md:h-12',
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
            // Never prefetch the other language: the shopper hasn't chosen it,
            // and a cached prefetch could answer a later click
            prefetch={false}
            scroll={false}
            className={cn(
              'flex h-full min-w-10 items-center justify-center rounded-full px-3 text-xs font-bold transition-colors',
              active
                ? 'bg-brand-teal text-white'
                : 'text-brand-navy hover:text-brand-teal'
            )}
          >
            <span className={LABEL_FONTS[locale]}>
              {LOCALE_SHORT_NAMES[locale]}
            </span>
          </Link>
        );
      })}
    </nav>
  );
};

// Floating bottom-left, where it never crowds the header on small phones.
// On phones it sits above the tab bar (`tabBar`, storefront and account) or
// the bottom edge (checkout), and higher when a page has a MobileActionBar.
// The seasonal snow switch stacks above it (snowfall.tsx). It stays under the
// install prompt and consent banner, like BackToTop on the right.
export const FloatingLanguageSwitcher = ({
  tabBar = true,
}: {
  tabBar?: boolean;
}) => (
  <div
    className={cn(
      'fixed left-4 z-20 md:bottom-8 md:left-8',
      tabBar
        ? 'bottom-[calc(var(--tabbar-h)+env(safe-area-inset-bottom)+1rem)] max-md:[body:has([data-mobile-action-bar])_&]:bottom-[calc(var(--tabbar-h)+env(safe-area-inset-bottom)+5.5rem)]'
        : 'bottom-[calc(env(safe-area-inset-bottom)+1rem)] max-md:[body:has([data-mobile-action-bar])_&]:bottom-[calc(env(safe-area-inset-bottom)+5.5rem)]'
    )}
  >
    {/* useSearchParams needs a Suspense boundary on static pages */}
    <Suspense>
      <LanguageSwitcher />
    </Suspense>
  </div>
);

export default LanguageSwitcher;
