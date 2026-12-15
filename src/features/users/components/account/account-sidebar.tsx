import { useTranslations } from 'next-intl';
import Image from 'next/image';
import NextLink from 'next/link';
import { Link } from '@/i18n/navigation';
import {
  KeyRoundIcon,
  LayoutDashboardIcon,
  LogOutIcon,
  MapPinIcon,
  PackageIcon,
  Trash2Icon,
  UserIcon,
  type LucideIcon,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { signOutUser } from '@/features/auth/actions';

export const ACCOUNT_TABS = [
  'orders',
  'details',
  'address',
  'security',
  'delete',
] as const;

export type AccountTab = (typeof ACCOUNT_TABS)[number];

export const isAccountTab = (value: unknown): value is AccountTab =>
  ACCOUNT_TABS.includes(value as AccountTab);

// /user/profile?tab=… shows one section at a time
export const accountTabHref = (tab: AccountTab) => `/user/profile?tab=${tab}`;

// Labels: account.tabs.<id>
const TAB_LINKS: { id: AccountTab; icon: LucideIcon }[] = [
  { id: 'orders', icon: PackageIcon },
  { id: 'details', icon: UserIcon },
  { id: 'address', icon: MapPinIcon },
  { id: 'security', icon: KeyRoundIcon },
  { id: 'delete', icon: Trash2Icon },
];

// Profile summary + the tabs that choose which section the page shows
const AccountSidebar = ({
  active,
  name,
  email,
  image,
  memberSince,
  isAdmin,
}: {
  active: AccountTab;
  name: string;
  email: string;
  image: string | null;
  memberSince: string;
  isAdmin: boolean;
}) => {
  const t = useTranslations('account');
  return (
    <aside className='flex min-w-0 flex-col gap-4 lg:sticky lg:top-6 lg:gap-5'>
      {/* Phones: avatar beside the text. Desktop: stacked and centered. */}
      <div className='flex items-center gap-4 rounded-2xl border border-brand-line bg-white p-4 lg:flex-col lg:gap-3 lg:p-6 lg:text-center'>
        {image ? (
          <Image
            src={image}
            alt=''
            width={96}
            height={96}
            className='size-16 shrink-0 rounded-full object-cover ring-4 ring-brand-teal/10 lg:size-24'
          />
        ) : (
          <span
            aria-hidden='true'
            className='flex size-16 shrink-0 items-center justify-center rounded-full bg-brand-teal font-heading text-2xl font-bold text-white ring-4 ring-brand-teal/10 lg:size-24 lg:text-4xl'
          >
            {name.charAt(0).toUpperCase() || 'U'}
          </span>
        )}
        <div className='flex min-w-0 max-w-full flex-1 flex-col gap-0.5 lg:gap-3'>
          <div className='min-w-0'>
            <p className='truncate font-heading text-lg font-bold text-brand-ink lg:text-xl'>
              {name}
            </p>
            <p className='truncate text-sm text-brand-body'>{email}</p>
          </div>
          <p className='text-xs text-brand-gray'>
            {t('memberSince', { date: memberSince })}
          </p>
        </div>
      </div>

      {/* Phones: a 2-column grid of tabs (3 on small tablets), no sideways
          scrolling. Desktop: a vertical list. */}
      <nav
        aria-label={t('sections')}
        className='rounded-2xl border border-brand-line bg-white p-2'
      >
        <ul className='grid grid-cols-2 gap-1 sm:grid-cols-3 lg:flex lg:flex-col'>
          {TAB_LINKS.map(({ id, icon: Icon }) => (
            <li key={id} className='min-w-0'>
              <Link
                href={accountTabHref(id)}
                scroll={false}
                aria-current={active === id ? 'page' : undefined}
                className={cn(
                  'flex h-full items-center gap-2 rounded-xl px-3 py-2.5 text-[13px] font-semibold leading-tight transition-colors sm:text-sm lg:gap-3 lg:px-4 lg:py-3',
                  active === id
                    ? id === 'delete'
                      ? 'bg-destructive text-white'
                      : 'bg-brand-teal text-white'
                    : id === 'delete'
                      ? 'text-destructive hover:bg-destructive/10'
                      : 'text-brand-ink2 hover:bg-brand-teal/10 hover:text-brand-teal'
                )}
              >
                <Icon className='size-4 shrink-0' aria-hidden='true' />
                {t(`tabs.${id}`)}
              </Link>
            </li>
          ))}
          {isAdmin && (
            <li className='min-w-0 lg:mt-1 lg:border-t lg:border-brand-line lg:pt-1'>
              {/* The admin is English only, outside the /si routes */}
              <NextLink
                href='/admin/overview'
                className='flex h-full items-center gap-2 rounded-xl px-3 py-2.5 text-[13px] font-semibold leading-tight text-brand-ink2 transition-colors hover:bg-brand-teal/10 hover:text-brand-teal sm:text-sm lg:gap-3 lg:px-4 lg:py-3'
              >
                <LayoutDashboardIcon
                  className='size-4 shrink-0'
                  aria-hidden='true'
                />
                {t('adminDashboard')}
              </NextLink>
            </li>
          )}
          {/* The header account menu is desktop-only, so phones sign out
              here (or from the ☰ menu) */}
          <li className='min-w-0 lg:mt-1 lg:border-t lg:border-brand-line lg:pt-1'>
            <form action={signOutUser} className='h-full'>
              <button
                type='submit'
                className='flex h-full w-full items-center gap-2 rounded-xl px-3 py-2.5 text-left text-[13px] font-semibold leading-tight text-brand-ink2 transition-colors hover:bg-brand-teal/10 hover:text-brand-teal sm:text-sm lg:gap-3 lg:px-4 lg:py-3'
              >
                <LogOutIcon className='size-4 shrink-0' aria-hidden='true' />
                {t('signOut')}
              </button>
            </form>
          </li>
        </ul>
      </nav>
    </aside>
  );
};

export default AccountSidebar;
