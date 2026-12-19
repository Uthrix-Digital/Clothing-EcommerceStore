import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { HomeIcon, SearchIcon } from 'lucide-react';
import { siteConfig } from '@/config/site';
import BrandLogo from '@/components/shared/brand-logo';

const NotFoundPage = () => {
  const t = useTranslations('common');
  return (
    <main className='relative flex min-h-dvh flex-col items-center justify-center px-5 py-12 pt-safe text-center'>
      <Link href='/' aria-label={t('homeLabel', { name: siteConfig.name })}>
        <BrandLogo withName name={siteConfig.name} className='h-10 text-2xl' />
      </Link>

      <p
        aria-hidden='true'
        className='mt-10 font-display text-[120px] font-black leading-none text-brand-ink [font-stretch:125%] md:mt-14 md:text-[200px]'
      >
        404
      </p>

      <h1 className='display-title mt-6 text-[26px] md:text-[34px]'>
        {t.rich('notFound.title', {
          em: (chunks) => <span className='text-brand-gray'>{chunks}</span>,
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
