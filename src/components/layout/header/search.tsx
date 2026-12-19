'use client';

import { Search as SearchIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

// Search field that submits to /search?q= (header menu, home hero,
// product listing)
const Search = ({
  className,
  defaultValue,
}: {
  className?: string;
  defaultValue?: string;
}) => {
  return (
    <form
      action='/search'
      method='GET'
      role='search'
      className={cn('w-full', className)}
    >
      {/* Grey search block from the design: icon on the left, the
          placeholder on the right */}
      <div className='relative flex h-12 w-full items-center bg-[#DADAD8] transition-shadow focus-within:ring-2 focus-within:ring-brand-ink'>
        <button
          type='submit'
          aria-label='Search'
          className='flex h-full w-12 shrink-0 items-center justify-center text-brand-ink transition-opacity hover:opacity-60'
        >
          <SearchIcon className='size-[18px]' strokeWidth={1.75} />
        </button>
        <input
          name='q'
          type='search'
          defaultValue={defaultValue}
          placeholder='Search'
          aria-label='Search products'
          // 16px on phones so iOS doesn't zoom into the field
          className='h-full w-full bg-transparent pr-5 text-right text-base tracking-[0.08em] text-brand-ink placeholder:text-brand-gray focus:text-left focus:outline-none md:text-sm [&:not(:placeholder-shown)]:text-left [&::-webkit-search-cancel-button]:hidden'
        />
      </div>
    </form>
  );
};

export default Search;
