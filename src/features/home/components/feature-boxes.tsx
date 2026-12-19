import {
  BanknoteIcon,
  HeadsetIcon,
  RotateCcwIcon,
  TruckIcon,
  type LucideIcon,
} from 'lucide-react';
import { FREE_SHIPPING_THRESHOLD } from '@/features/bag/pricing';
import { RETURN_WINDOW_DAYS } from '@/lib/structured-data';
import { cn, formatCurrency } from '@/lib/utils';
import { siteConfig } from '@/config/site';

// Store promises: a quiet row of four with thin icons and dividers
const FeatureBoxes = () => {
  const features: {
    icon: LucideIcon;
    title: string;
    text: string;
  }[] = [
    {
      icon: TruckIcon,
      title: 'Free shipping',
      text: `On orders over ${formatCurrency(FREE_SHIPPING_THRESHOLD, { cents: false })}`,
    },
    {
      icon: BanknoteIcon,
      title: 'Pay your way',
      text: 'Cash on delivery or bank transfer',
    },
    {
      icon: HeadsetIcon,
      title: 'Customer care',
      text: '24 hour follow up',
    },
    {
      icon: RotateCcwIcon,
      title: 'Easy returns',
      text: `Within ${RETURN_WINDOW_DAYS} days`,
    },
  ];

  return (
    <section
      aria-labelledby='store-promises'
      className='wrapper !pb-0 !pt-20 md:!pt-32'
    >
      {/* Keeps the outline H1 > H2 > H3: the tiles' titles are H3s */}
      <h2 id='store-promises' className='sr-only'>
        {'Why shop with '}
        {siteConfig.name}
      </h2>
      <ul className='grid grid-cols-2 border-y border-brand-line lg:grid-cols-4'>
        {features.map((f, i) => {
          const Icon = f.icon;
          return (
            <li
              key={f.title}
              className={cn(
                'flex flex-col items-start gap-3 px-3 py-6 sm:px-6 md:py-8',
                i % 2 === 1 && 'border-l border-brand-line',
                i >= 2 && 'border-t border-brand-line lg:border-t-0',
                i === 2 && 'lg:border-l'
              )}
            >
              <Icon
                className='size-6 text-brand-ink'
                strokeWidth={1.25}
                aria-hidden='true'
              />
              <div className='min-w-0'>
                <h3 className='text-xs font-medium uppercase tracking-[0.1em] text-brand-ink md:text-sm'>
                  {f.title}
                </h3>
                <p className='mt-1.5 text-[13px] leading-snug text-brand-body md:text-sm'>
                  {f.text}
                </p>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
};

export default FeatureBoxes;
