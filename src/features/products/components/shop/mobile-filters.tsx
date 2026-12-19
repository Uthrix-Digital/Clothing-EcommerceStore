'use client';

import { useTranslations } from 'next-intl';
import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { SlidersHorizontal } from 'lucide-react';
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from '@/components/ui/drawer';

// Phones only: the shop sidebar (categories, price) in a bottom sheet, so
// products come first on the page. It closes once a filter changes the URL.
const MobileFilters = ({
  activeCount,
  children,
}: {
  activeCount: number;
  children: React.ReactNode;
}) => {
  const t = useTranslations('search');
  const [open, setOpen] = useState(false);
  const query = useSearchParams().toString();

  useEffect(() => {
    setOpen(false);
  }, [query]);

  return (
    <Drawer open={open} onOpenChange={setOpen} showSwipeHandle>
      <DrawerTrigger className='flex h-9 items-center gap-2 px-0.5 text-[15px] font-bold uppercase tracking-[0.08em] text-brand-ink [font-stretch:112%] md:hidden'>
        <SlidersHorizontal className='size-4' />
        {t('filters')}
        {activeCount > 0 && (
          <span className='flex size-5 items-center justify-center rounded-full bg-brand-accent text-[11px] font-medium tracking-normal text-white'>
            {activeCount}
          </span>
        )}
      </DrawerTrigger>
      <DrawerContent className='max-h-[85dvh] rounded-none bg-[#F1F1EF]'>
        <DrawerHeader className='text-left!'>
          <DrawerTitle className='display-title text-2xl'>
            {t('filters')}
          </DrawerTitle>
          <DrawerDescription className='sr-only'>
            {t('filtersDescription')}
          </DrawerDescription>
        </DrawerHeader>
        <div className='flex flex-col gap-6 overflow-y-auto px-4 pb-[max(1.5rem,env(safe-area-inset-bottom))]'>
          {children}
        </div>
      </DrawerContent>
    </Drawer>
  );
};

export default MobileFilters;
