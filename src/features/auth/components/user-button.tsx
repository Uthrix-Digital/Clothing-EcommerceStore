import { getTranslations } from 'next-intl/server';
import NextLink from 'next/link';
import { Link } from '@/i18n/navigation';
import {
  HeartIcon,
  LayoutDashboardIcon,
  LogOutIcon,
  PackageIcon,
  UserIcon,
} from 'lucide-react';
import { getSession } from '@/lib/auth/guards';
import { signOutUser } from '@/features/auth/actions';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils';
import Avatar from '@/components/shared/avatar';

const menuItemClass = 'cursor-pointer gap-3 rounded-lg px-3 py-2.5';

const UserButton = async () => {
  const session = await getSession();
  const t = await getTranslations('header.user');

  if (!session) {
    return (
      <Button render={<Link href='/sign-in' />} nativeButton={false}>
        <UserIcon /> {t('signIn')}
      </Button>
    );
  }

  const { name, email, image, role } = session.user;
  const isAdmin = role === 'admin';

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={t('menu')}
        className='rounded-full ring-offset-2 ring-offset-background transition hover:ring-2 hover:ring-brand-line focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-teal data-popup-open:ring-2 data-popup-open:ring-brand-teal'
      >
        <Avatar name={name} image={image} size={32} />
      </DropdownMenuTrigger>

      <DropdownMenuContent
        align='end'
        sideOffset={10}
        className='w-72 rounded-xl p-2 shadow-lg'
      >
        <div className='flex items-center gap-3 px-3 py-2.5 font-normal'>
          <Avatar name={name} image={image} size={40} />
          <div className='min-w-0 flex-1'>
            <div className='flex items-center gap-2'>
              <p className='truncate text-sm font-bold'>{name}</p>
              {isAdmin && (
                <span className='shrink-0 rounded-full bg-brand-teal/10 px-2 py-0.5 text-[11px] font-bold text-brand-teal'>
                  {t('admin')}
                </span>
              )}
            </div>
            <p className='truncate text-xs text-muted-foreground'>{email}</p>
          </div>
        </div>

        <DropdownMenuSeparator className='my-2' />

        <DropdownMenuGroup>
          <DropdownMenuItem
            render={<Link href='/user/profile?tab=details' />}
            className={menuItemClass}
          >
            <UserIcon />
            {t('profile')}
          </DropdownMenuItem>
          <DropdownMenuItem
            render={<Link href='/user/profile?tab=orders' />}
            className={menuItemClass}
          >
            <PackageIcon />
            {t('orders')}
          </DropdownMenuItem>
          <DropdownMenuItem
            render={<Link href='/watchlist' />}
            className={menuItemClass}
          >
            <HeartIcon />
            {t('watchlist')}
          </DropdownMenuItem>
        </DropdownMenuGroup>

        {isAdmin && (
          <>
            <DropdownMenuSeparator className='my-2' />
            <DropdownMenuItem
              render={<NextLink href='/admin/overview' />}
              className={menuItemClass}
            >
              <LayoutDashboardIcon />
              {t('adminDashboard')}
            </DropdownMenuItem>
          </>
        )}

        <DropdownMenuSeparator className='my-2' />

        <form action={signOutUser}>
          <DropdownMenuItem
            render={<button type='submit' />}
            nativeButton
            className={cn(
              menuItemClass,
              'w-full text-destructive focus:bg-destructive/10 focus:text-destructive'
            )}
          >
            <LogOutIcon />
            {t('signOut')}
          </DropdownMenuItem>
        </form>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default UserButton;
