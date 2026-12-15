'use client';
import { useTranslations } from 'next-intl';
import { ChevronLeftIcon, ChevronRightIcon } from 'lucide-react';
import { useRouter, useSearchParams } from 'next/navigation';
import { formUrlQuery } from '@/lib/utils';
import { cn } from '@/lib/utils';

type PaginationProps = {
  page: number | string;
  totalPages: number;
  urlParamName?: string;
  // Section to keep in view after changing page, e.g. 'orders'
  hash?: string;
};

// Page numbers to show: all when few, otherwise first/last + window with gaps
const getPages = (current: number, total: number): (number | '…')[] => {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const pages: (number | '…')[] = [1];
  const start = Math.max(2, current - 1);
  const end = Math.min(total - 1, current + 1);
  if (start > 2) pages.push('…');
  for (let i = start; i <= end; i++) pages.push(i);
  if (end < total - 1) pages.push('…');
  pages.push(total);
  return pages;
};

const Pagination = ({
  page,
  totalPages,
  urlParamName,
  hash,
}: PaginationProps) => {
  const t = useTranslations('common');
  const router = useRouter();
  const searchParams = useSearchParams();
  const current = Number(page);

  const goTo = (pageValue: number) => {
    const newUrl = formUrlQuery({
      params: searchParams.toString(),
      key: urlParamName || 'page',
      value: pageValue.toString(),
    });

    router.push(hash ? `${newUrl}#${hash}` : newUrl);
  };

  return (
    <nav aria-label={t('pagination')} className='flex items-center gap-2'>
      <button
        type='button'
        aria-label={t('previousPage')}
        disabled={current <= 1}
        onClick={() => goTo(current - 1)}
        className='flex size-10 items-center justify-center rounded-full border border-brand-line bg-white text-brand-navy transition-colors hover:border-brand-teal hover:bg-brand-teal hover:text-white disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-brand-line disabled:hover:bg-white disabled:hover:text-brand-navy'
      >
        <ChevronLeftIcon className='size-4' />
      </button>
      {getPages(current, totalPages).map((p, i) =>
        p === '…' ? (
          <span key={`gap-${i}`} className='w-4 text-center text-brand-gray'>
            …
          </span>
        ) : (
          <button
            key={p}
            type='button'
            aria-label={t('pageN', { page: p })}
            aria-current={p === current ? 'page' : undefined}
            onClick={() => p !== current && goTo(p)}
            className={cn(
              'flex size-10 items-center justify-center rounded-full border text-sm font-bold transition-colors',
              p === current
                ? 'border-brand-teal bg-brand-teal text-white'
                : 'border-brand-line bg-white text-brand-navy hover:border-brand-teal hover:text-brand-teal'
            )}
          >
            {p}
          </button>
        )
      )}
      <button
        type='button'
        aria-label={t('nextPage')}
        disabled={current >= totalPages}
        onClick={() => goTo(current + 1)}
        className='flex size-10 items-center justify-center rounded-full border border-brand-line bg-white text-brand-navy transition-colors hover:border-brand-teal hover:bg-brand-teal hover:text-white disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-brand-line disabled:hover:bg-white disabled:hover:text-brand-navy'
      >
        <ChevronRightIcon className='size-4' />
      </button>
    </nav>
  );
};

export default Pagination;
