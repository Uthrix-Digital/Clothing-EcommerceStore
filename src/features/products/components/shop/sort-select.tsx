'use client';

import { ChevronDownIcon } from 'lucide-react';
import { useRouter, useSearchParams } from 'next/navigation';

const SORT_OPTIONS = [
  { value: 'newest', label: 'Default sorting' },
  { value: 'lowest', label: 'Price: low to high' },
  { value: 'highest', label: 'Price: high to low' },
  { value: 'rating', label: 'Top rated' },
];

const SortSelect = ({ sort }: { sort: string }) => {
  const router = useRouter();
  const searchParams = useSearchParams();

  return (
    <label className='relative flex items-center gap-1'>
      <span className='sr-only'>Sort products</span>
      <select
        value={sort}
        onChange={(e) => {
          const params = new URLSearchParams(searchParams.toString());
          params.set('sort', e.target.value);
          params.set('page', '1');
          router.push(`/search?${params.toString()}`);
        }}
        className='h-9 cursor-pointer appearance-none bg-transparent pl-1 pr-6 text-sm tracking-[0.04em] text-brand-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-ring'
      >
        {SORT_OPTIONS.map(({ value, label }) => (
          <option key={value} value={value}>
            {label}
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
