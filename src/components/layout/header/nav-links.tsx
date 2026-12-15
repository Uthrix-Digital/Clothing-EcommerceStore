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

// Red brush-stroke "New" sticker perched on the top-right corner of a
// highlighted link, in a thin navy frame. Hidden from screen readers: the
// link text already says what it is.
const NewTag = ({ label }: { label: string }) => (
  <span
    aria-hidden
    className='pointer-events-none absolute -right-4 -top-3.5 flex h-[26px] w-[46px] -rotate-6 items-center justify-center'
  >
    <svg
      viewBox='0 0 100 56'
      preserveAspectRatio='none'
      className='absolute inset-0 size-full overflow-visible'
    >
      <rect
        x='12'
        y='8'
        width='74'
        height='46'
        fill='none'
        stroke='#1E2A55'
        strokeWidth='1.5'
        vectorEffect='non-scaling-stroke'
      />
      <path
        fill='#E11D48'
        d='M9 17 15 12 27 11 33 7 47 8 58 4 70 6 79 2 85 6 92 1 91 8 98 11 95 17 99 22 95 28 98 34 94 40 96 46 86 48 74 52 60 50 47 54 34 51 22 53 13 49 6 45 9 39 3 34 7 29 1 25 6 21ZM0 14 13 13 1 17ZM2 40 9 41 1 44Z'
      />
    </svg>
    <span className='relative text-[10px] font-extrabold italic uppercase leading-none tracking-wide text-white'>
      {label}
    </span>
  </span>
);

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
            className={cn(
              navLinkClass,
              link.highlight && 'relative w-fit',
              current === link.href && 'text-brand-teal'
            )}
          >
            {t(link.title)}
            {link.highlight && <NewTag label={t('newTag')} />}
          </Link>
        </Fragment>
      ))}
    </nav>
  );
};

export default NavLinks;
