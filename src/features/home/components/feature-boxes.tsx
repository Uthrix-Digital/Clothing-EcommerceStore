import { useTranslations } from 'next-intl';
import {
  BanknoteIcon,
  HeadsetIcon,
  RotateCcwIcon,
  TruckIcon,
  type LucideIcon,
} from 'lucide-react';
import { FREE_SHIPPING_THRESHOLD } from '@/features/bag/pricing';
import { RETURN_WINDOW_DAYS } from '@/lib/structured-data';
import { formatCurrency } from '@/lib/utils';
import { siteConfig } from '@/config/site';

// Store promises, in pastel tiles under the hero
const FeatureBoxes = () => {
  const t = useTranslations('home.promises');
  const features: {
    icon: LucideIcon;
    title: string;
    text: string;
    tile: string;
    badge: string;
  }[] = [
    {
      icon: TruckIcon,
      title: t('freeShipping'),
      text: t('freeShippingText', {
        amount: formatCurrency(FREE_SHIPPING_THRESHOLD, { cents: false }),
      }),
      tile: 'bg-brand-sky',
      badge: 'bg-brand-teal-bright',
    },
    {
      icon: BanknoteIcon,
      title: t('payYourWay'),
      text: t('payYourWayText'),
      tile: 'bg-brand-lilac',
      badge: 'bg-[#B661D2]',
    },
    {
      icon: HeadsetIcon,
      title: t('care'),
      text: t('careText'),
      tile: 'bg-brand-mint',
      badge: 'bg-[#4CB944]',
    },
    {
      icon: RotateCcwIcon,
      title: t('returns'),
      text: t('returnsText', { days: RETURN_WINDOW_DAYS }),
      tile: 'bg-brand-peach',
      badge: 'bg-brand-orange',
    },
  ];

  return (
    <section
      aria-labelledby='store-promises'
      className='wrapper !pb-0 !pt-6 md:!pt-10'
    >
      {/* Keeps the outline H1 > H2 > H3: the tiles' titles are H3s */}
      <h2 id='store-promises' className='sr-only'>
        {t('heading', { name: siteConfig.name })}
      </h2>
      <ul className='grid grid-cols-2 gap-3 md:gap-5 lg:grid-cols-4'>
        {features.map((f) => {
          const Icon = f.icon;
          return (
            <li
              key={f.title}
              className={`flex flex-col items-start gap-3 rounded-2xl p-4 sm:flex-row sm:items-center sm:gap-4 md:p-5 ${f.tile}`}
            >
              <span
                className={`flex size-12 shrink-0 items-center justify-center rounded-xl text-white shadow-sm md:size-14 ${f.badge}`}
              >
                <Icon className='size-6 md:size-7' aria-hidden='true' />
              </span>
              <div className='min-w-0'>
                <h3 className='text-base font-bold leading-tight text-brand-navy md:text-lg'>
                  {f.title}
                </h3>
                <p className='mt-1 text-[13px] font-medium leading-snug text-brand-body md:text-sm'>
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
