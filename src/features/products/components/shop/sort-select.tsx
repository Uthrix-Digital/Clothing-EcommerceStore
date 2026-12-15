'use client';

import { useTranslations } from 'next-intl';
import { ChevronDownIcon } from 'lucide-react';
import { useSearchParams } from 'next/navigation';
import { useRouter } from '@/i18n/navigation';

const SORT_OPTIONS = ['newest', 'lowest', 'highest', 'rating'] as const;

const SortSelect = ({ sort }: { sort: string }) => {
  const t = useTranslations('search');
  const router = useRouter();
  const searchParams = useSearchParams();

  return (
    <label className='relative flex items-center gap-1'>
      <span className='sr-only'>{t('sortProducts')}</span>
      <select
        value={sort}
        onChange={(e) => {
          const params = new URLSearchParams(searchParams.toString());
          params.set('sort', e.target.value);
          params.set('page', '1');
          router.push(`/search?${params.toString()}`);
        }}
        className='h-9 cursor-pointer appearance-none rounded-full bg-transparent pl-1 pr-6 text-sm font-semibold text-brand-navy focus:outline-none focus-visible:ring-2 focus-visible:ring-ring'
      >
        {SORT_OPTIONS.map((value) => (
          <option key={value} value={value}>
            {t(`sort.${value}`)}
          </option>
        ))}
      </select>
      <ChevronDownIcon
        aria-hidden='true'
        className='pointer-events-none absolute right-0 size-4 text-brand-navy'
      />
    </label>
  );
};

export default SortSelect;
