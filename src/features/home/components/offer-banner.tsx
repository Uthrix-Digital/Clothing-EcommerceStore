import { useTranslations } from 'next-intl';
import Image from 'next/image';
import PillButton from '@/features/home/components/pill-button';
import { DashedSwirl, Ring, Sparkle } from '@/components/shared/decorations';
import { FREE_SHIPPING_THRESHOLD } from '@/features/bag/pricing';
import { formatCurrency } from '@/lib/utils';

// Wide teal banner between product rows: the free shipping offer, which is
// always true (it comes from the bag pricing constants)
const OfferBanner = () => {
  const t = useTranslations('home');
  return (
    <section className='wrapper !pb-0 !pt-16 md:!pt-24'>
      <div className='relative isolate overflow-hidden rounded-[24px] bg-brand-teal text-white md:rounded-[32px]'>
        <div
          aria-hidden='true'
          className='absolute -bottom-32 -left-16 -z-10 h-64 w-[70%] rounded-[50%] bg-brand-teal-bright/35'
        />
        <DashedSwirl className='right-[38%] top-4 hidden h-[180px] w-[150px] rotate-90 text-white/30 md:block' />
        <Sparkle className='left-[6%] top-8 size-5 text-brand-yellow' />
        <Sparkle className='bottom-10 left-[44%] size-3.5 text-white/70' />
        <Ring className='right-[6%] top-8 size-5 text-white/60' />
        <div className='grid items-center md:grid-cols-[1.3fr_1fr]'>
          <div className='flex flex-col items-start gap-5 px-6 py-10 md:px-14 md:py-14 lg:px-20'>
            <h2 className='text-[28px] font-bold leading-tight tracking-tight md:text-4xl'>
              {t.rich('offer.title', {
                amount: () => (
                  <span className='text-brand-yellow-light'>
                    {formatCurrency(FREE_SHIPPING_THRESHOLD, { cents: false })}
                  </span>
                ),
              })}
            </h2>
            <p className='max-w-md text-base font-medium text-white/90'>
              {t('offer.text')}
            </p>
            <PillButton href='/search' light className='mt-1'>
              {t('shopNow')}
            </PillButton>
          </div>
          <div className='relative hidden h-full min-h-[280px] md:block'>
            <div className='absolute inset-y-8 right-10 aspect-square overflow-hidden rounded-full border-[6px] border-white/70 lg:right-16'>
              <Image
                src='/images/home/photo-4.jpg'
                alt={t('offer.imageAlt')}
                fill
                sizes='300px'
                className='object-cover object-[79%_center]'
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default OfferBanner;
