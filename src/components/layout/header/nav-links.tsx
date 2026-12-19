'use client';

import { Fragment } from 'react';
import { Link } from '@/i18n/navigation';
import { useSearchParams } from 'next/navigation';
import { usePathname } from '@/i18n/navigation';
import { cn } from '@/lib/utils';
import { useTranslations } from 'next-intl';
import { navLinkClass } from '@/components/layout/header/styles';

type NavLink = {
  title: 'home' | 'shop' | 'newArrivals' | 'contact';
  href: string;
  highlight?: boolean;
};

export const NAV_LINKS: NavLink[] = [
  { title: 'home', href: '/' },
  { title: 'shop', href: '/search' },
  {
    title: 'newArrivals',
    href: '/search?category=new-arrivals',
    highlight: true,
  },
  // The Categories drawer button (passed in as `categories`) goes here
  { title: 'contact', href: '/contact' },
];

// Order: Home, Shop, New Arrivals, Categories, Contact. The blog is linked
// from the footer only.
const NavLinks = ({
  className,
  categories,
}: {
  className?: string;
  categories?: React.ReactNode;
}) => {
  const t = useTranslations('common');
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const query = searchParams.toString();
  const current = query ? `${pathname}?${query}` : pathname;

  return (
    <nav className={className}>
      {NAV_LINKS.map((link) => (
        <Fragment key={link.href}>
          {link.href === '/contact' && categories}
          <Link
            href={link.href}
            aria-current={current === link.href ? 'page' : undefined}
            className={cn(navLinkClass, link.highlight && 'w-fit')}
          >
            {t(link.title)}
          </Link>
        </Fragment>
      ))}
    </nav>
  );
};

export default NavLinks;
