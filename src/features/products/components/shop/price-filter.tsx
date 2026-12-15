'use client';

import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { useRouter } from '@/i18n/navigation';
import { formatCurrency } from '@/lib/utils';

const MIN = 0;
const MAX = 5000;
const STEP = 100;

const parseRange = (price: string | null): [number, number] => {
  if (!price || price === 'all') return [MIN, MAX];
  const [lo, hi] = price.split('-').map(Number);
  return [
    Number.isFinite(lo) ? lo : MIN,
    Number.isFinite(hi) ? Math.min(hi, MAX) : MAX,
  ];
};

// Dual-handle price slider; "Apply" sets the existing `price=min-max` filter
const PriceFilter = () => {
  const t = useTranslations('search');
  const router = useRouter();
  const searchParams = useSearchParams();
  const current = searchParams.get('price');
  const [[lo, hi], setRange] = useState(() => parseRange(current));

  const go = (price: string) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set('price', price);
    params.set('page', '1');
    router.push(`/search?${params.toString()}`);
  };

  const left = ((lo - MIN) / (MAX - MIN)) * 100;
  const right = ((hi - MIN) / (MAX - MIN)) * 100;

  return (
    <div className='flex flex-col items-end gap-5'>
      <div className='flex w-full flex-col gap-4'>
        <div className='price-range relative h-[22px] w-full'>
          <div className='absolute inset-x-[10px] top-[8px] h-1.5 rounded-full bg-brand-line' />
          <div
            className='absolute top-[8px] h-1.5 rounded-full bg-brand-teal'
            style={{
              left: `calc(10px + (100% - 20px) * ${left / 100})`,
              right: `calc(10px + (100% - 20px) * ${1 - right / 100})`,
            }}
          />
          <input
            type='range'
            aria-label={t('minPrice')}
            min={MIN}
            max={MAX}
            step={STEP}
            value={lo}
            onChange={(e) =>
              setRange([Math.min(Number(e.target.value), hi - STEP), hi])
            }
          />
          <input
            type='range'
            aria-label={t('maxPrice')}
            min={MIN}
            max={MAX}
            step={STEP}
            value={hi}
            onChange={(e) =>
              setRange([lo, Math.max(Number(e.target.value), lo + STEP)])
            }
          />
        </div>
        <div className='flex justify-between text-sm font-semibold text-brand-body'>
          <span>{formatCurrency(lo)}</span>
          <span>{formatCurrency(hi)}</span>
        </div>
      </div>
      <div className='flex items-center gap-4'>
        {current && current !== 'all' && (
          <button
            type='button'
            onClick={() => {
              setRange([MIN, MAX]);
              go('all');
            }}
            className='text-sm font-semibold text-brand-gray hover:text-brand-teal'
          >
            {t('reset')}
          </button>
        )}
        <button
          type='button'
          onClick={() => go(`${lo}-${hi}`)}
          className='btn-pill h-10 px-6'
        >
          {t('apply')}
        </button>
      </div>
    </div>
  );
};

export default PriceFilter;
