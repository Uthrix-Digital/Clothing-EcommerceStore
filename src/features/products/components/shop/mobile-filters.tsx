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
      <DrawerTrigger className='flex h-9 items-center gap-2 rounded-full border border-brand-line bg-white px-3.5 text-sm font-bold text-brand-navy md:hidden'>
        <SlidersHorizontal className='size-4' />
        {t('filters')}
        {activeCount > 0 && (
          <span className='flex size-5 items-center justify-center rounded-full bg-brand-teal text-[11px] text-white'>
            {activeCount}
          </span>
        )}
      </DrawerTrigger>
      <DrawerContent className='max-h-[85dvh]'>
        <DrawerHeader className='text-left!'>
          <DrawerTitle className='font-heading text-2xl'>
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
