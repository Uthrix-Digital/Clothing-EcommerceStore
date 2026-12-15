import { useTranslations } from 'next-intl';
import Image from 'next/image';
import PillButton from '@/features/home/components/pill-button';
import { DashedSwirl, Ring, Sparkle } from '@/components/shared/decorations';

// Static hero, shown until an admin makes a slide live (/admin/banners)
const Hero = () => {
  const t = useTranslations('home');
  return (
    <section className='wrapper !pb-0 !pt-4 md:!pt-8'>
      <div className='relative isolate overflow-hidden rounded-[24px] bg-brand-teal text-white md:rounded-[32px]'>
        {/* Soft shapes and doodles behind the content */}
        <div
          aria-hidden='true'
          className='absolute -right-24 -top-24 -z-10 size-[420px] rounded-full bg-white/10 md:size-[560px]'
        />
        <div
          aria-hidden='true'
          className='absolute -bottom-40 left-1/3 -z-10 size-[360px] rounded-full bg-brand-teal-bright/40'
        />
        <DashedSwirl className='-left-6 top-6 hidden h-[260px] w-[220px] text-white/40 md:block' />
        <Sparkle className='left-[8%] top-[14%] size-4 text-white/80' />
        <Sparkle className='left-[46%] top-[12%] hidden size-5 text-brand-yellow md:block' />
        <Sparkle className='bottom-[16%] left-[38%] hidden size-3 text-white/70 md:block' />
        <Ring className='right-[44%] top-[18%] hidden size-6 text-brand-yellow md:block' />

        <div className='grid items-center gap-6 px-6 pb-0 pt-10 md:grid-cols-[1.1fr_1fr] md:gap-4 md:px-14 md:py-0 lg:px-20'>
          <div className='flex flex-col items-start gap-5 md:py-16 lg:py-20'>
            <span className='rounded-md bg-brand-yellow px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-brand-navy'>
              {t('hero.badge')}
            </span>
            <h1 className='text-[40px] font-bold leading-[1.08] tracking-tight md:text-5xl lg:text-[64px]'>
              {t.rich('hero.title', { br: () => <br /> })}
            </h1>
            <p className='max-w-md text-base font-medium leading-relaxed text-white/90 md:text-lg'>
              {t('hero.text')}
            </p>
            <PillButton href='/search' light className='mt-2 h-12 px-7'>
              {t('shopNow')}
            </PillButton>
          </div>
          <div className='relative mx-auto aspect-square w-full max-w-[420px] self-end md:max-w-none'>
            <div className='absolute inset-x-[6%] bottom-0 top-[8%] rounded-t-full bg-white/15' />
            <div className='absolute inset-x-[10%] bottom-0 top-[12%] overflow-hidden rounded-t-full border-[6px] border-b-0 border-white/70'>
              <Image
                src='/images/home/hero.jpg'
                alt={t('hero.imageAlt')}
                fill
                loading='eager'
                fetchPriority='high'
                sizes='(min-width: 768px) 45vw, 90vw'
                className='object-cover object-[30%_center]'
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
