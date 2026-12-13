'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  BabyIcon,
  ChevronDownIcon,
  GalleryHorizontalIcon,
  LandmarkIcon,
  LayoutDashboardIcon,
  LucideIcon,
  MegaphoneIcon,
  NewspaperIcon,
  PackageIcon,
  MessageSquareQuoteIcon,
  ShoppingBagIcon,
  TagsIcon,
  UsersIcon,
  WalletIcon,
} from 'lucide-react';
import { cn } from '@/lib/utils';

type NavLink = { title: string; href: string; icon: LucideIcon };
type NavGroup = {
  title: string;
  icon: LucideIcon;
  children: { title: string; href: string }[];
};

const links: (NavLink | NavGroup)[] = [
  { title: 'Overview', href: '/admin/overview', icon: LayoutDashboardIcon },
  { title: 'Products', href: '/admin/products', icon: PackageIcon },
  { title: 'Categories', href: '/admin/categories', icon: TagsIcon },
  { title: 'Age ranges', href: '/admin/age-ranges', icon: BabyIcon },
  { title: 'Orders', href: '/admin/orders', icon: ShoppingBagIcon },
  { title: 'Expenses', href: '/admin/expenses', icon: WalletIcon },
  { title: 'Meta campaigns', href: '/admin/campaigns', icon: MegaphoneIcon },
  { title: 'Users', href: '/admin/users', icon: UsersIcon },
  { title: 'Reviews', href: '/admin/reviews', icon: MessageSquareQuoteIcon },
  { title: 'Blog', href: '/admin/blog', icon: NewspaperIcon },
  {
    title: 'Banners',
    icon: GalleryHorizontalIcon,
    children: [
      { title: 'Main banners', href: '/admin/banners' },
      { title: 'Photoshoots gallery', href: '/admin/banners/photoshoots' },
      { title: 'Featured banners', href: '/admin/banners/featured' },
    ],
  },
  { title: 'Bank accounts', href: '/admin/bank-accounts', icon: LandmarkIcon },
];

const matches = (pathname: string, href: string) =>
  pathname === href || pathname.startsWith(`${href}/`);

const linkClass = (active: boolean) =>
  cn(
    'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
    active
      ? 'bg-brand-teal/10 text-brand-teal'
      : 'text-muted-foreground hover:bg-muted hover:text-foreground'
  );

const Group = ({
  group,
  pathname,
  onNavigate,
}: {
  group: NavGroup;
  pathname: string;
  onNavigate?: () => void;
}) => {
  // /admin/banners/featured also matches /admin/banners: the longest match wins
  const activeHref = group.children
    .map((child) => child.href)
    .filter((href) => matches(pathname, href))
    .sort((a, b) => b.length - a.length)[0];
  const [toggled, setToggled] = useState<boolean | null>(null);
  const open = toggled ?? Boolean(activeHref);
  const Icon = group.icon;

  return (
    <div className='flex flex-col gap-1'>
      <button
        type='button'
        onClick={() => setToggled(!open)}
        aria-expanded={open}
        className={cn(
          linkClass(false),
          activeHref && 'text-foreground',
          'w-full'
        )}
      >
        <Icon className='size-4' aria-hidden='true' />
        <span className='flex-1 text-left'>{group.title}</span>
        <ChevronDownIcon
          className={cn('size-4 transition-transform', open && 'rotate-180')}
          aria-hidden='true'
        />
      </button>
      {open && (
        <div className='ml-5 flex flex-col gap-1 border-l pl-2'>
          {group.children.map(({ title, href }) => {
            const active = href === activeHref;

            return (
              <Link
                key={href}
                href={href}
                onClick={onNavigate}
                aria-current={active ? 'page' : undefined}
                className={cn(linkClass(active), 'py-1.5')}
              >
                {title}
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
};

// Admin section links, used by the desktop sidebar and the mobile sheet
const AdminNav = ({ onNavigate }: { onNavigate?: () => void }) => {
  const pathname = usePathname();

  return (
    <nav className='flex flex-col gap-1'>
      {links.map((item) => {
        if ('children' in item) {
          return (
            <Group
              key={item.title}
              group={item}
              pathname={pathname}
              onNavigate={onNavigate}
            />
          );
        }

        const { title, href, icon: Icon } = item;
        const active = matches(pathname, href);

        return (
          <Link
            key={href}
            href={href}
            onClick={onNavigate}
            aria-current={active ? 'page' : undefined}
            className={linkClass(active)}
          >
            <Icon className='size-4' aria-hidden='true' />
            {title}
          </Link>
        );
      })}
    </nav>
  );
};

export default AdminNav;
