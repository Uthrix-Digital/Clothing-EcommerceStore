import { useTranslations } from 'next-intl';
import Image from 'next/image';
import { Link } from '@/i18n/navigation';
import { siteConfig } from '@/config/site';

// Split auth panel: logo, title, description and the form on the left, a
// friendly photo on the right (from md up). The descendant classes give the
// shared shadcn inputs and buttons the storefront's rounded look here only.
const AuthCard = ({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: React.ReactNode;
}) => {
  const t = useTranslations('auth');
  const tCommon = useTranslations('common');
  return (
    <div className='mx-auto grid w-full max-w-4xl overflow-hidden rounded-[24px] border border-brand-line bg-white shadow-card md:grid-cols-2 md:rounded-[32px]'>
      <div className='flex flex-col gap-6 px-6 py-8 sm:px-10 md:py-12'>
        <div className='flex flex-col items-center gap-4 text-center'>
          <Link
            href='/'
            aria-label={tCommon('homeLabel', { name: siteConfig.name })}
          >
            <Image
              src='/images/brand/logo.svg'
              width={792}
              height={201}
              alt={tCommon('logoAlt', { name: siteConfig.name })}
              preload
              className='h-10 w-auto md:h-11'
            />
          </Link>
          <div className='flex flex-col gap-1.5'>
            <h1 className='text-[26px] font-bold leading-tight text-brand-navy'>
              {title}
            </h1>
            <p className='text-sm text-brand-body'>{description}</p>
          </div>
        </div>
        <div className='space-y-4 [&_button[type=submit]]:h-11 [&_button[type=submit]]:rounded-full [&_button[type=submit]]:font-bold [&_input:not([type=checkbox])]:h-11 [&_input:not([type=checkbox])]:rounded-full [&_input:not([type=checkbox])]:px-5'>
          {children}
        </div>
      </div>
      <div className='relative hidden min-h-[520px] bg-brand-teal-soft md:block'>
        <Image
          src='/images/home/sign-in-up.jpg'
          alt=''
          fill
          sizes='448px'
          className='object-cover'
        />
        <div className='absolute inset-x-6 bottom-6 rounded-2xl bg-white/90 p-5 backdrop-blur'>
          <p className='font-bold text-brand-navy'>{t('cardTagline')}</p>
          <p className='mt-1 text-sm text-brand-body'>{t('cardPerks')}</p>
        </div>
      </div>
    </div>
  );
};

// A one-line notice above a form: success (reset done) or error
export const AuthNotice = ({
  variant,
  children,
}: {
  variant: 'success' | 'error';
  children: React.ReactNode;
}) => (
  <p
    role={variant === 'error' ? 'alert' : 'status'}
    className={
      variant === 'error'
        ? 'rounded-xl bg-destructive/10 p-3 text-center text-sm text-destructive'
        : 'rounded-xl bg-brand-teal-soft p-3 text-center text-sm text-brand-navy'
    }
  >
    {children}
  </p>
);

export default AuthCard;
