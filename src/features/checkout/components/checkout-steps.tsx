import { useTranslations } from 'next-intl';
import React from 'react';
import { Check } from 'lucide-react';
import { cn } from '@/lib/utils';

const STEPS = ['signIn', 'delivery', 'payment', 'placeOrder'] as const;

const CheckoutSteps = ({ current = 0 }) => {
  const t = useTranslations('checkout.steps');
  return (
    <ol className='flex items-center gap-x-2 sm:gap-x-3'>
      {STEPS.map((step, index) => {
        const done = index < current;
        const active = index === current;
        return (
          <React.Fragment key={step}>
            <li
              aria-current={active ? 'step' : undefined}
              className={cn(
                'flex shrink-0 items-center gap-2 text-sm font-bold',
                active
                  ? 'text-brand-teal'
                  : done
                    ? 'text-brand-navy'
                    : 'text-brand-gray'
              )}
            >
              <span
                className={cn(
                  'flex size-7 items-center justify-center rounded-full border-2 text-xs',
                  active && 'border-brand-teal bg-brand-teal text-white',
                  done &&
                    'border-brand-teal bg-brand-teal-soft text-brand-teal',
                  !active && !done && 'border-brand-line'
                )}
              >
                {done ? <Check className='size-4' /> : index + 1}
              </span>
              {/* Phones: only the current step is named, so it fits a line */}
              <span className={cn(!active && 'sr-only sm:not-sr-only')}>
                {t(step)}
              </span>
            </li>
            {index < STEPS.length - 1 && (
              <li
                aria-hidden
                className='h-0.5 min-w-2 flex-1 rounded-full bg-brand-line'
              />
            )}
          </React.Fragment>
        );
      })}
    </ol>
  );
};

export default CheckoutSteps;
