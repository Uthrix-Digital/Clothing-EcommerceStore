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

// Right side of the header: watchlist, bag ("Cart" pill + circle) and
// account. Phones show search, watchlist and account here; the bag also
// lives in the bottom tab bar.
const Menu = async () => {
  // The bag is cached per request (shared with the bag drawer)
  const bag = await getHeaderBag();

  return (
    <div className='flex items-center gap-2 md:gap-4 xl:gap-6'>
      <MobileSearch />
      <WatchlistDrawer bag={bag} />
      <div className='hidden md:contents'>
        <BagLink />
      </div>
      <UserButton />
    </div>
  );
};

// Phones and tablets: the hamburger opens this sheet with search, the links,
// the categories and the account links.
export const MenuSheet = async () => {
  const [session, t] = await Promise.all([
    getSession(),
    getTranslations('common'),
  ]);

  return (
    <MobileMenu className='flex flex-col gap-6'>
      <SheetTitle className='display-title text-2xl'>{t('menu')}</SheetTitle>
      <SheetDescription className='sr-only'>
        {t('siteNavigation')}
      </SheetDescription>
      <Search />
      <Suspense>
        <NavLinks
          className='flex flex-col gap-1 [&>a]:text-lg [&>a]:uppercase'
          categories={
            <CategoryDrawer
              trigger={
                <button className='py-2 text-left text-lg font-medium uppercase tracking-[0.06em] [font-stretch:112%] hover:opacity-60'>
                  {t('categories')}
                </button>
              }
            />
          }
        />
      </Suspense>
      {session ? (
        <div className='mt-auto flex flex-col gap-1 border-t border-brand-line pt-4 text-sm uppercase tracking-[0.06em]'>
          <Link href='/user/profile' className='py-2.5'>
            {t('myAccount')}
          </Link>
          <form action={signOutUser}>
            <button
              type='submit'
              className='flex items-center gap-2 py-2.5 uppercase text-destructive'
            >
              <LogOutIcon className='size-4' />
              {t('signOut')}
            </button>
          </form>
        </div>
      ) : (
        <div className='mt-auto flex gap-6 border-t border-brand-line pt-4 text-sm uppercase tracking-[0.06em]'>
          <Link href='/sign-in'>{t('login')}</Link>
          <Link href='/sign-up'>{t('register')}</Link>
        </div>
      )}
    </MobileMenu>
  );
};

export default Menu;
