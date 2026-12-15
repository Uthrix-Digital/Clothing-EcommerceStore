'use client';

import { useCallback, useEffect, useState, useSyncExternalStore } from 'react';
import Image from 'next/image';
import { usePathname } from '@/i18n/navigation';
import { Share, SquarePlus, X } from 'lucide-react';
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
} from '@/components/ui/drawer';
import { useTranslations } from 'next-intl';
import { siteConfig } from '@/config/site';
import { isTrackingEnabled } from '@/config/analytics';
import { useConsent } from '@/features/analytics/consent';
import {
  INSTALL_STORAGE_KEYS,
  VISIT_COUNTED_KEY,
  detectPlatform,
  isPathAllowed,
  shouldOfferInstall,
} from '@/features/pwa/install';
import {
  ENGAGED_EVENT,
  installPromptStore,
} from '@/features/pwa/install-store';

// Wait a moment after the page settles so the banner doesn't pop in mid-tap
const SHOW_DELAY_MS = 3000;

const isStandalone = () =>
  window.matchMedia('(display-mode: standalone)').matches ||
  (navigator as Navigator & { standalone?: boolean }).standalone === true;

function readStorage() {
  try {
    const dismissed = localStorage.getItem(INSTALL_STORAGE_KEYS.dismissedAt);
    return {
      visits: Number(localStorage.getItem(INSTALL_STORAGE_KEYS.visits)) || 0,
      engaged: localStorage.getItem(INSTALL_STORAGE_KEYS.engaged) === '1',
      dismissedAt: dismissed ? Number(dismissed) : null,
    };
  } catch {
    return null; // storage blocked: never offer
  }
}

// Counts this visit once per browser session
function countVisit() {
  try {
    if (sessionStorage.getItem(VISIT_COUNTED_KEY)) return;
    sessionStorage.setItem(VISIT_COUNTED_KEY, '1');
    const visits =
      (Number(localStorage.getItem(INSTALL_STORAGE_KEYS.visits)) || 0) + 1;
    localStorage.setItem(INSTALL_STORAGE_KEYS.visits, String(visits));
  } catch {
    // ignore
  }
}

// Phones only: a small card above the tab bar inviting the visitor to add the
// store to their home screen. Android/Chromium gets the browser's own install
// prompt; iOS gets Share > Add to Home Screen steps. Hidden once installed,
// on a first visit, on pages with their own bottom bar, and for 30 days after
// it is closed. Mounted in the storefront layout (never in checkout).
const InstallPrompt = () => {
  const t = useTranslations('pwa');
  const pathname = usePathname();
  const deferred = useSyncExternalStore(
    installPromptStore.subscribe,
    installPromptStore.getSnapshot,
    installPromptStore.getServerSnapshot
  );
  const [eligible, setEligible] = useState(false);
  const [iosHelpOpen, setIosHelpOpen] = useState(false);

  const evaluate = useCallback(() => {
    if (isStandalone()) return setEligible(false);
    const stored = readStorage();
    setEligible(!!stored && shouldOfferInstall({ ...stored, now: Date.now() }));
  }, []);

  useEffect(() => {
    countVisit();
    const timer = window.setTimeout(evaluate, SHOW_DELAY_MS);
    window.addEventListener(ENGAGED_EVENT, evaluate);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener(ENGAGED_EVENT, evaluate);
    };
  }, [evaluate]);

  const platform =
    typeof navigator === 'undefined'
      ? 'unsupported'
      : detectPlatform({
          userAgent: navigator.userAgent,
          hasInstallPrompt: !!deferred,
        });

  const dismiss = () => {
    try {
      localStorage.setItem(
        INSTALL_STORAGE_KEYS.dismissedAt,
        String(Date.now())
      );
    } catch {
      // ignore
    }
    setEligible(false);
  };

  const install = async () => {
    if (platform === 'ios') return setIosHelpOpen(true);
    if (!deferred) return;
    await deferred.prompt();
    const { outcome } = await deferred.userChoice;
    installPromptStore.clear();
    // Installed: the standalone app never shows this. Declined: back off.
    if (outcome === 'dismissed') dismiss();
    else setEligible(false);
  };

  // The cookie banner sits in the same spot: one card at a time
  const consent = useConsent();
  const consentPending = isTrackingEnabled && !consent;

  const visible =
    eligible &&
    !consentPending &&
    platform !== 'unsupported' &&
    isPathAllowed(pathname);

  return (
    <>
      {visible && (
        <div
          role='region'
          aria-label={t('installRegion')}
          className='fixed inset-x-3 bottom-[calc(var(--tabbar-h)+env(safe-area-inset-bottom)+0.75rem)] z-30 flex items-center gap-3 rounded-2xl border border-brand-line bg-white p-3 shadow-[0_8px_30px_rgba(0,0,0,0.12)] animate-in fade-in slide-in-from-bottom-4 md:hidden'
        >
          <Image
            src='/icons/icon-192.png'
            alt=''
            width={48}
            height={48}
            className='size-12 shrink-0 rounded-xl border border-brand-line'
          />
          <div className='min-w-0 flex-1'>
            <p className='truncate font-bold leading-tight text-brand-ink'>
              {t('getTheApp')}
            </p>
            <p className='text-xs leading-snug text-brand-body'>
              {t('shopFaster')}
            </p>
          </div>
          <button
            type='button'
            onClick={install}
            className='h-9 shrink-0 rounded-full bg-brand-teal px-4 text-sm font-bold text-white'
          >
            {t('install')}
          </button>
          <button
            type='button'
            onClick={dismiss}
            aria-label={t('notNow')}
            className='-ml-1 flex size-8 shrink-0 items-center justify-center rounded-full text-brand-gray'
          >
            <X className='size-4' />
          </button>
        </div>
      )}

      {/* iOS has no install API: show the Share > Add to Home Screen steps */}
      <Drawer open={iosHelpOpen} onOpenChange={setIosHelpOpen} showSwipeHandle>
        <DrawerContent>
          <DrawerHeader className='text-left!'>
            <DrawerTitle className='font-heading text-2xl'>
              {t('iosTitle', { name: siteConfig.name })}
            </DrawerTitle>
            <DrawerDescription>
              {t('iosDescription')}
            </DrawerDescription>
          </DrawerHeader>
          <ol className='flex flex-col gap-4 px-4 pb-[max(1.5rem,env(safe-area-inset-bottom))] text-brand-ink'>
            <li className='flex items-center gap-3'>
              <span className='flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand-teal-soft text-brand-teal'>
                <Share className='size-5' />
              </span>
              <span>
                {t.rich('iosStep1', {
                  strong: (chunks) => <strong>{chunks}</strong>,
                })}
              </span>
            </li>
            <li className='flex items-center gap-3'>
              <span className='flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand-teal-soft text-brand-teal'>
                <SquarePlus className='size-5' />
              </span>
              <span>
                {t.rich('iosStep2', {
                  strong: (chunks) => <strong>{chunks}</strong>,
                })}
              </span>
            </li>
          </ol>
        </DrawerContent>
      </Drawer>
    </>
  );
};

export default InstallPrompt;
