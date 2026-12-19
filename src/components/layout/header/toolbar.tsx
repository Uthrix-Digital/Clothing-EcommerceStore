import { Link } from '@/i18n/navigation';
import {
  CircleHelpIcon,
  MailIcon,
  PhoneIcon,
  TruckIcon,
  UserRoundIcon,
} from 'lucide-react';
import { getTranslations } from 'next-intl/server';
import { getSession } from '@/lib/auth/guards';
import { emailHref, phoneHref, siteConfig } from '@/config/site';
import { FREE_SHIPPING_THRESHOLD } from '@/features/bag/pricing';
import { formatCurrency } from '@/lib/utils';

// Thin black strip above the header: contact details, the free shipping
// offer and the account links. Phones show only the offer (the tab bar has
// sign-in).
const Toolbar = async () => {
  const [session, t, tHeader] = await Promise.all([
    getSession(),
    getTranslations('common'),
    getTranslations('header'),
  ]);

  return (
    <div className='w-full bg-brand-ink text-[11px] uppercase tracking-[0.12em] text-white/90'>
      <div className='wrapper flex h-9 items-center justify-center gap-6 !py-0 md:justify-between'>
        <div className='hidden items-center gap-6 lg:flex'>
          <a
            href={phoneHref}
            className='flex items-center gap-1.5 hover:underline'
          >
            <PhoneIcon className='size-3.5' aria-hidden='true' />
            {siteConfig.contact.phone}
          </a>
          <a
            href={emailHref}
            className='flex items-center gap-1.5 hover:underline'
          >
            <MailIcon className='size-3.5' aria-hidden='true' />
            {siteConfig.contact.email}
          </a>
        </div>
        <p className='flex items-center gap-2'>
          <TruckIcon className='size-3.5' aria-hidden='true' />
          <span>
            {tHeader.rich('freeShipping', {
              amount: formatCurrency(FREE_SHIPPING_THRESHOLD, { cents: false }),
              strong: (chunks) => (
                <strong className='font-semibold text-white underline decoration-white/50 underline-offset-4'>
                  {chunks}
                </strong>
              ),
            })}
          </span>
        </p>
        <div className='hidden items-center gap-5 md:flex'>
          <Link
            href='/faq'
            className='flex items-center gap-1.5 hover:underline'
          >
            <CircleHelpIcon className='size-3.5' aria-hidden='true' />
            {t('help')}
          </Link>
          {session ? (
            <span className='flex items-center gap-1.5'>
              <UserRoundIcon className='size-3.5' aria-hidden='true' />
              {session.user?.name
                ? t('hiName', { name: session.user.name.split(' ')[0] })
                : t('hiThere')}
            </span>
          ) : (
            <span className='flex items-center gap-1.5'>
              <UserRoundIcon className='size-3.5' aria-hidden='true' />
              <Link href='/sign-in' className='hover:underline'>
                {t('login')}
              </Link>
              <span aria-hidden='true'>/</span>
              <Link href='/sign-up' className='hover:underline'>
                {t('register')}
              </Link>
            </span>
          )}
        </div>
      </div>
    </div>
  );
};

export default Toolbar;
