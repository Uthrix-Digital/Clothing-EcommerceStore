import { useTranslations } from 'next-intl';
import Image from 'next/image';
import { Link } from '@/i18n/navigation';
import { HomeIcon, SearchIcon } from 'lucide-react';
import { siteConfig } from '@/config/site';
import { Ring, Sparkle } from '@/components/shared/decorations';

// "4 0 4" as toy blocks, each with its own colour and tilt
const BLOCKS = [
  { char: '4', className: 'bg-brand-teal-bright -rotate-6' },
  { char: '0', className: 'bg-brand-orange rotate-3 translate-y-2' },
  { char: '4', className: 'bg-brand-rose rotate-6' },
];

const NotFoundPage = () => {
  const t = useTranslations('common');
  return (
    <main className='relative isolate flex min-h-dvh flex-col items-center justify-center overflow-hidden bg-brand-teal-soft px-5 py-12 pt-safe text-center'>
      <div
        aria-hidden='true'
        className='absolute -left-24 -top-24 -z-10 size-80 rounded-full bg-brand-teal-bright/15'
      />
      <div
        aria-hidden='true'
        className='absolute -bottom-28 -right-20 -z-10 size-96 rounded-full bg-brand-yellow/20'
      />
      <Sparkle className='left-[18%] top-[22%] size-6 text-brand-orange' />
      <Sparkle className='right-[20%] top-[30%] size-4 text-brand-teal-bright' />
      <Ring className='bottom-[24%] left-[24%] size-5 text-brand-rose/70' />

      <Link href='/' aria-label={t('homeLabel', { name: siteConfig.name })}>
        <Image
          src='/images/brand/logo.svg'
          width={792}
          height={201}
          alt={t('logoAlt', { name: siteConfig.name })}
          preload
          className='h-10 w-auto md:h-12'
        />
      </Link>

      <div
        aria-hidden='true'
        className='mt-10 flex items-end gap-3 md:mt-14 md:gap-5'
      >
        {BLOCKS.map((b, i) => (
          <span
            key={i}
            className={`flex size-24 items-center justify-center rounded-3xl text-6xl font-bold text-white shadow-card ring-4 ring-white md:size-36 md:text-8xl ${b.className}`}
          >
            {b.char}
          </span>
        ))}
      </div>

      <h1 className='mt-10 text-[28px] font-bold leading-tight text-brand-navy md:mt-14 md:text-[40px]'>
        {t.rich('notFound.title', {
          em: (chunks) => <span className='text-brand-teal'>{chunks}</span>,
        })}
      </h1>
      <p className='mt-3 max-w-md text-[15px] leading-relaxed text-brand-body'>
        {t('notFound.text')}
      </p>
      <div className='mt-8 flex flex-wrap justify-center gap-3'>
        <Link href='/' className='btn-pill h-12 px-7'>
          <HomeIcon className='size-4' aria-hidden='true' />
          {t('notFound.home')}
        </Link>
        <Link href='/search' className='btn-pill-light h-12 px-7'>
          <SearchIcon className='size-4' aria-hidden='true' />
          {t('notFound.shop')}
        </Link>
      </div>
    </main>
  );
};

export default NotFoundPage;
