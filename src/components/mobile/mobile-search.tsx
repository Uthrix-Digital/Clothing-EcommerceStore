'use client';

import { useState } from 'react';
import { Search as SearchIcon } from 'lucide-react';
import Search from '@/components/layout/header/search';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import { useTranslations } from 'next-intl';
import { cn } from '@/lib/utils';
import { headerIconClass } from '@/components/layout/header/styles';

// Phones only: a search icon in the app bar that drops a search field from
// the top. The field gets focus (and the keyboard) as soon as it opens.
const MobileSearch = () => {
  const t = useTranslations('common');
  const [open, setOpen] = useState(false);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger
        className={cn(headerIconClass, 'md:hidden')}
        aria-label={t('searchProducts')}
      >
        <SearchIcon className='size-[18px]' strokeWidth={1.9} />
      </SheetTrigger>
      <SheetContent
        side='top'
        className='bg-[#F1F1EF] p-6 pt-safe'
        onSubmit={() => setOpen(false)}
      >
        <div className='flex flex-col gap-4 pt-4'>
          <SheetTitle className='display-title text-xl'>
            {t('searchToys')}
          </SheetTitle>
          <SheetDescription className='sr-only'>
            {t('searchDescription')}
          </SheetDescription>
          <Search />
        </div>
      </SheetContent>
    </Sheet>
  );
};

export default MobileSearch;
