'use client';

import { useTranslations } from 'next-intl';
import { useEffect, useState } from 'react';
import { ArrowUpIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

// Shown once the page has scrolled this far (px)
const SHOW_AFTER = 600;

// Floating round button, bottom right, that scrolls back to the top. On
// phones it sits above the tab bar, and higher still when a page has a
// MobileActionBar. It stays under the install prompt and consent banner.
const BackToTop = () => {
  const t = useTranslations('common');
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      setVisible(window.scrollY > SHOW_AFTER);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  const scrollToTop = () => {
    const reduceMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
  };

  return (
    <button
      type='button'
      onClick={scrollToTop}
      aria-label={t('backToTop')}
      title={t('backToTop')}
      tabIndex={visible ? 0 : -1}
      aria-hidden={!visible}
      className={cn(
        'fixed right-4 z-20 flex size-12 items-center justify-center rounded-full border-[3px] border-white bg-brand-teal text-white shadow-soft transition-all duration-300 hover:bg-brand-teal-deep focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-teal focus-visible:ring-offset-2 md:right-8 md:size-14',
        'bottom-[calc(var(--tabbar-h)+env(safe-area-inset-bottom)+1rem)] md:bottom-8',
        'max-md:[body:has([data-mobile-action-bar])_&]:bottom-[calc(var(--tabbar-h)+env(safe-area-inset-bottom)+5.5rem)]',
        visible
          ? 'translate-y-0 opacity-100'
          : 'pointer-events-none translate-y-4 opacity-0'
      )}
    >
      <ArrowUpIcon className='size-5 md:size-6' aria-hidden='true' />
    </button>
  );
};

export default BackToTop;
