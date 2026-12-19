import { useTranslations } from 'next-intl';
import { Check } from 'lucide-react';
import { cn } from '@/lib/utils';

const STEPS = ['signIn', 'delivery', 'payment', 'placeOrder'] as const;

// The design's step tabs: upper-case names, the current one in ink, done
// ones with a tick, the rest in grey
const CheckoutSteps = ({ current = 0 }) => {
  const t = useTranslations('checkout.steps');
  return (
    <ol className='flex items-center gap-x-6 overflow-x-auto border-b border-brand-line pb-3 [scrollbar-width:none] sm:gap-x-10 [&::-webkit-scrollbar]:hidden'>
      {STEPS.map((step, index) => {
        const done = index < current;
        const active = index === current;
        return (
          <li
            key={step}
            aria-current={active ? 'step' : undefined}
            className={cn(
              'flex shrink-0 items-center gap-1.5 text-sm uppercase tracking-[0.04em] md:text-base',
              active
                ? 'text-brand-ink'
                : done
                  ? 'text-brand-body'
                  : 'text-brand-gray/70'
            )}
          >
            {done ? (
              <Check className='size-4' aria-hidden='true' />
            ) : (
              <span className='text-xs tabular-nums' aria-hidden='true'>
                0{index + 1}
              </span>
            )}
            {/* Phones: only the current step is named, so it fits a line */}
            <span className={cn(!active && 'sr-only sm:not-sr-only')}>
              {t(step)}
            </span>
          </li>
        );
      })}
    </ol>
  );
};

export default CheckoutSteps;
