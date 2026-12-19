'use client';

import { useRef, useState } from 'react';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { useTranslations } from 'next-intl';
import { cn } from '@/lib/utils';
import { headerPlainIconClass } from '@/components/layout/header/styles';
import { HamburgerIcon } from '@/components/layout/header/hamburger-icon';

// The mobile / tablet menu: a slide-in sheet whose contents come from the
// (server) header. It closes as soon as the user picks a link or searches,
// so the new page shows straight away instead of behind the open menu.
const MobileMenu = ({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) => {
  const t = useTranslations('common');
  const [open, setOpen] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);

  // One handler for every link in the menu, including the category drawer
  // (React events bubble out of its portal). Don't check defaultPrevented:
  // next/link always prevents the default to navigate client-side.
  // Ctrl/Cmd/Shift-clicks open a new tab or window, so the menu stays open.
  const closeOnLinkClick = (event: React.MouseEvent<HTMLElement>) => {
    const link = (event.target as HTMLElement).closest('a[href]');
    if (link && !event.metaKey && !event.ctrlKey && !event.shiftKey) {
      setOpen(false);
    }
  };

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger
        className={cn(headerPlainIconClass, '-ml-1.5')}
        aria-label={t('openMenu')}
      >
        <HamburgerIcon />
      </SheetTrigger>
      <SheetContent
        ref={panelRef}
        side='left'
        className={cn('bg-[#F1F1EF] p-6 outline-none', className)}
        // The dialog would focus the search box first, which pops up the phone
        // keyboard. Focus the panel instead; Tab still reaches the search.
        initialFocus={panelRef}
        onClick={closeOnLinkClick}
        onSubmit={() => setOpen(false)}
      >
        {children}
      </SheetContent>
    </Sheet>
  );
};

export default MobileMenu;
