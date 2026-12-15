'use client';

import { Search as SearchIcon } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { getPathname } from '@/i18n/navigation';
import { cn } from '@/lib/utils';

// Header search: a rounded field that submits to /search?q=
const Search = ({ className }: { className?: string }) => {
  const t = useTranslations('common');
  const locale = useLocale();

  return (
    <form
      action={getPathname({ href: '/search', locale })}
      method='GET'
      role='search'
      className={cn('w-full', className)}
    >
      <div className='relative flex h-11 w-full items-center rounded-full border border-brand-line bg-white transition-colors focus-within:border-brand-teal focus-within:ring-2 focus-within:ring-brand-teal/15'>
        <input
          name='q'
          type='search'
          placeholder={t('searchPlaceholder')}
          aria-label={t('searchProducts')}
          // 16px on phones so iOS doesn't zoom into the field
          className='h-full w-full rounded-full bg-transparent pl-5 pr-12 text-base font-medium text-brand-navy placeholder:text-brand-gray focus:outline-none md:text-sm [&::-webkit-search-cancel-button]:hidden'
        />
        <button
          type='submit'
          aria-label={t('search')}
          className='absolute right-1 top-1/2 flex size-9 -translate-y-1/2 items-center justify-center rounded-full text-brand-navy transition-colors hover:bg-brand-teal hover:text-white'
        >
          <SearchIcon className='size-[18px]' strokeWidth={2.25} />
        </button>
      </div>
    </form>
  );
};

export default Search;
