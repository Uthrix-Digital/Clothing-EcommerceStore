import { Suspense } from 'react';
import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { siteConfig } from '@/config/site';
import Toolbar from '@/components/layout/header/toolbar';
import Menu, { MenuSheet } from '@/components/layout/header/menu';
import NavLinks from '@/components/layout/header/nav-links';
import { headerPlainIconClass } from '@/components/layout/header/styles';
import CategoryDrawer from '@/components/layout/header/category-drawer';
import BrandLogo from '@/components/shared/brand-logo';
import { HamburgerIcon } from '@/components/layout/header/hamburger-icon';

// Header from the Figma design: menu and links on the left, the mark in the
// middle, round black buttons (watchlist, bag, account) on the right.
// Desktop: the hamburger opens the category drawer. Phones and tablets: it
// opens the menu sheet (search, links, categories, account).
const Header = async () => {
  const t = await getTranslations('common');

  return (
    <>
      <Toolbar />
      {/* On phones the bar sticks to the top like an app bar (pt-safe clears
          the status bar in the installed app) */}
      <header className='sticky top-0 z-40 w-full bg-[#F1F1EF]/90 pt-safe backdrop-blur supports-[backdrop-filter]:bg-[#F1F1EF]/80 md:static md:bg-transparent md:backdrop-blur-none'>
        <div className='wrapper grid grid-cols-[1fr_auto_1fr] items-center gap-4 !py-3 md:!py-6 lg:!py-8'>
          <div className='flex items-center gap-6 xl:gap-8'>
            <div className='lg:hidden'>
              <MenuSheet />
            </div>
            <div className='hidden items-center gap-6 lg:flex xl:gap-8'>
              <CategoryDrawer
                trigger={
                  <button
                    type='button'
                    className={headerPlainIconClass}
                    aria-label={t('categories')}
                  >
                    <HamburgerIcon />
                  </button>
                }
              />
              <Suspense>
                <NavLinks className='flex items-center gap-6 xl:gap-8' />
              </Suspense>
            </div>
          </div>
          <Link
            href='/'
            className='flex h-9 items-center justify-center md:h-11'
            aria-label={t('homeLabel', { name: siteConfig.name })}
          >
            <BrandLogo className='h-full' />
          </Link>
          <div className='flex justify-end'>
            <Menu />
          </div>
        </div>
      </header>
    </>
  );
};

export default Header;
