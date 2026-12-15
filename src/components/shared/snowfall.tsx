'use client';

import { useSyncExternalStore } from 'react';
import Snowfall from 'react-snowfall';
import { SnowflakeIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

const REDUCED_MOTION = '(prefers-reduced-motion: reduce)';
// The visitor's choice, kept in this browser: 'on' | 'off'. A display
// setting only, no personal data.
const STORAGE_KEY = 'snowfall';
const CHANGE_EVENT = 'snowfall-change';

function subscribe(onChange: () => void) {
  const query = window.matchMedia(REDUCED_MOTION);
  query.addEventListener('change', onChange);
  window.addEventListener('storage', onChange);
  window.addEventListener(CHANGE_EVENT, onChange);
  return () => {
    query.removeEventListener('change', onChange);
    window.removeEventListener('storage', onChange);
    window.removeEventListener(CHANGE_EVENT, onChange);
  };
}

// On unless the visitor turned it off, or (before they choose) their device
// asks for reduced motion.
function isSnowing() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved) return saved === 'on';
  return !window.matchMedia(REDUCED_MOTION).matches;
}

function setSnowing(on: boolean) {
  localStorage.setItem(STORAGE_KEY, on ? 'on' : 'off');
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

// Seasonal falling snow over the storefront, with a bottom-left switch to
// turn it off, stacked above the floating language switcher (3.5rem phone,
// 3.75rem md: its height plus a gap). The canvas is fixed to the
// viewport and ignores clicks; z-40 keeps it under dialogs and sheets (z-50).
// The default flake colour (#dee4fd) disappears on the white pages, so this
// is a deeper icy blue. Nothing renders on the server (it's a canvas, and
// the choice lives in localStorage).
export default function SeasonalSnowfall() {
  const mounted = useSyncExternalStore(
    subscribe,
    () => true,
    () => false
  );
  const snowing = useSyncExternalStore(subscribe, isSnowing, () => false);

  if (!mounted) return null;

  return (
    <>
      {snowing && (
        <Snowfall
          color='#b5d3ef'
          snowflakeCount={120}
          radius={[1, 3.5]}
          speed={[0.5, 2]}
          wind={[-0.5, 1.5]}
          style={{
            position: 'fixed',
            inset: 0,
            width: '100vw',
            height: '100vh',
            zIndex: 40,
          }}
        />
      )}
      <button
        type='button'
        onClick={() => setSnowing(!snowing)}
        aria-pressed={snowing}
        aria-label={snowing ? 'Turn off snow' : 'Turn on snow'}
        title={snowing ? 'Turn off snow' : 'Turn on snow'}
        className={cn(
          'fixed left-4 z-20 flex size-11 items-center justify-center rounded-full border-[3px] border-white shadow-soft transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-teal focus-visible:ring-offset-2 md:left-8 md:size-12',
          'bottom-[calc(var(--tabbar-h)+env(safe-area-inset-bottom)+4.5rem)] md:bottom-[5.75rem]',
          'max-md:[body:has([data-mobile-action-bar])_&]:bottom-[calc(var(--tabbar-h)+env(safe-area-inset-bottom)+9rem)]',
          snowing
            ? 'bg-brand-teal text-white hover:bg-brand-teal-deep'
            : 'bg-white text-brand-navy/60 hover:text-brand-teal'
        )}
      >
        <SnowflakeIcon className='size-5' aria-hidden='true' />
        {!snowing && (
          // Diagonal strike so "off" reads at a glance
          <span
            aria-hidden='true'
            className='absolute h-0.5 w-6 rotate-45 rounded-full bg-current'
          />
        )}
      </button>
    </>
  );
}
