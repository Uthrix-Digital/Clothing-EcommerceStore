import { Suspense } from 'react';
import { Link } from '@/i18n/navigation';
import BagLink from '@/components/layout/header/bag-link';
import WatchlistDrawer from '@/features/watchlist/components/watchlist-drawer';
import { getHeaderBag } from '@/components/layout/header-bag';
import Search from '@/components/layout/header/search';
import NavLinks from '@/components/layout/header/nav-links';
import CategoryDrawer from '@/components/layout/header/category-drawer';
import MobileMenu from '@/components/layout/header/mobile-menu';
import MobileSearch from '@/components/mobile/mobile-search';
import { SheetDescription, SheetTitle } from '@/components/ui/sheet';
import UserButton from '@/features/auth/components/user-button';
import { getSession } from '@/lib/auth/guards';
import { signOutUser } from '@/features/auth/actions';
import { LogOutIcon } from 'lucide-react';
import { getTranslations } from 'next-intl/server';
import LanguageSwitcher from '@/components/layout/header/language-switcher';

const Menu = async () => {
  // The bag is cached per request (shared with the bag drawer)
  const [session, bag, t] = await Promise.all([
    getSession(),
    getHeaderBag(),
    getTranslations('common'),
  ]);

  return (
    <div className='flex items-center gap-2 md:gap-3'>
      <Search className='mr-1 hidden w-[240px] lg:block xl:w-[260px] 2xl:w-[300px]' />
      {/* Phones: search opens from an icon; bag and account live in the
          bottom tab bar */}
      <Suspense>
        <LanguageSwitcher />
      </Suspense>
      <MobileSearch />
      <WatchlistDrawer bag={bag} />
      <div className='hidden md:contents'>
        <BagLink />
        {session && <UserButton />}
      </div>

      {/* Mobile / tablet menu */}
      <MobileMenu className='flex flex-col gap-6'>
        <SheetTitle className='font-heading text-2xl'>{t('menu')}</SheetTitle>
        <SheetDescription className='sr-only'>
          {t('siteNavigation')}
        </SheetDescription>
        <Search />
        <Suspense>
          <NavLinks
            className='flex flex-col gap-1'
            categories={
              <CategoryDrawer
                trigger={
                  <button className='py-2.5 text-left text-base font-bold hover:text-brand-teal'>
                    {t('categories')}
                  </button>
                }
              />
            }
          />
        </Suspense>
        {session ? (
          <div className='mt-auto flex flex-col gap-1 border-t border-brand-line pt-4 font-bold'>
            <Link href='/user/profile' className='py-2.5'>
              {t('myAccount')}
            </Link>
            <form action={signOutUser}>
              <button
                type='submit'
                className='flex items-center gap-2 py-2.5 text-destructive'
              >
                <LogOutIcon className='size-4' />
                {t('signOut')}
              </button>
            </form>
          </div>
        ) : (
          <div className='mt-auto flex gap-4 font-bold'>
            <Link href='/sign-in'>{t('login')}</Link>
            <Link href='/sign-up'>{t('register')}</Link>
          </div>
        )}
      </MobileMenu>
    </div>
  );
};

export default Menu;
