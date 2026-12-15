'use client';

import { forwardRef } from 'react';
import { Link } from '@/i18n/navigation';
import { usePathname } from '@/i18n/navigation';
import {
  House,
  LayoutGrid,
  type LucideIcon,
  ShoppingBag,
  Store,
  UserRound,
} from 'lucide-react';
import { useTranslations } from 'next-intl';
import { cn } from '@/lib/utils';

const itemClass =
  'flex h-full flex-col items-center justify-center gap-1 text-[11px] font-bold leading-none transition-colors';

const TabLabel = ({
  icon: Icon,
  label,
  active,
  badge,
}: {
  icon: LucideIcon;
  label: string;
  active?: boolean;
  badge?: number;
}) => (
  <>
    <span className='relative'>
      <Icon className='size-6' strokeWidth={active ? 2.25 : 1.75} />
      {!!badge && (
        <span className='absolute -right-2 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-brand-orange px-1 font-price text-[10px] font-semibold leading-none text-white'>
          {badge > 9 ? '9+' : badge}
        </span>
      )}
    </span>
    {label}
  </>
);

// The Categories tab opens the category drawer (a server component), which
// passes this in as its trigger. forwardRef + spread props let the drawer's
// DrawerTrigger (render prop) attach its handlers.
export const CategoriesTabButton = forwardRef<
  HTMLButtonElement,
  React.ButtonHTMLAttributes<HTMLButtonElement>
>((props, ref) => {
  const t = useTranslations('common.tabs');
  return (
    <button
      ref={ref}
      type='button'
      {...props}
      className={cn(itemClass, 'w-full text-brand-gray')}
    >
      <TabLabel icon={LayoutGrid} label={t('categories')} />
    </button>
  );
});
CategoriesTabButton.displayName = 'CategoriesTabButton';

const MobileTabBarNav = ({
  bagCount,
  signedIn,
  categories,
}: {
  bagCount: number;
  signedIn: boolean;
  categories: React.ReactNode;
}) => {
  const t = useTranslations('common.tabs');
  const pathname = usePathname();

  const tabs: {
    href: string;
    label: string;
    icon: LucideIcon;
    active: boolean;
    badge?: number;
  }[] = [
    { href: '/', label: t('home'), icon: House, active: pathname === '/' },
    {
      href: '/search',
      label: t('shop'),
      icon: Store,
      active: pathname.startsWith('/search') || pathname.startsWith('/product'),
    },
    {
      href: '/bag',
      label: t('bag'),
      icon: ShoppingBag,
      active: pathname.startsWith('/bag'),
      badge: bagCount,
    },
    {
      href: signedIn ? '/user/profile' : '/sign-in',
      label: signedIn ? t('account') : t('signIn'),
      icon: UserRound,
      active: pathname.startsWith('/user'),
    },
  ];

  const link = (tab: (typeof tabs)[number]) => (
    <li key={tab.label} className='h-full'>
      <Link
        href={tab.href}
        aria-current={tab.active ? 'page' : undefined}
        aria-label={
          tab.badge
            ? t('badge', { label: tab.label, count: tab.badge })
            : undefined
        }
        className={cn(
          itemClass,
          tab.active ? 'text-brand-teal' : 'text-brand-gray'
        )}
      >
        <TabLabel {...tab} />
      </Link>
    </li>
  );

  return (
    <nav
      aria-label={t('app')}
      className='fixed inset-x-0 bottom-0 z-40 border-t border-brand-line bg-white/95 pb-safe shadow-[0_-4px_16px_rgba(0,0,0,0.05)] backdrop-blur md:hidden'
    >
      <ul className='grid h-[var(--tabbar-h)] grid-cols-5'>
        {link(tabs[0])}
        {link(tabs[1])}
        <li className='h-full'>{categories}</li>
        {link(tabs[2])}
        {link(tabs[3])}
      </ul>
    </nav>
  );
};

export default MobileTabBarNav;
