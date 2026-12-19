import { useTranslations } from 'next-intl';
import BrandLogo from '@/components/shared/brand-logo';
import { Link } from '@/i18n/navigation';
import { siteConfig } from '@/config/site';

// Split auth panel: logo, title, description and the form on the left, a
// black panel with the store's line in the display face on the right (from
// md up). The descendant classes size the shared shadcn inputs and buttons.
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
    <div className='mx-auto grid w-full max-w-4xl overflow-hidden border border-brand-line bg-[#F7F7F5] md:grid-cols-2'>
      <div className='flex flex-col gap-6 px-6 py-8 sm:px-10 md:py-12'>
        <div className='flex flex-col items-center gap-4 text-center'>
          <Link
            href='/'
            aria-label={tCommon('homeLabel', { name: siteConfig.name })}
          >
            <BrandLogo
              withName
              name={siteConfig.name}
              className='h-10 text-2xl md:h-11'
            />
          </Link>
          <div className='flex flex-col gap-1.5'>
            <h1 className='display-title text-[26px]'>{title}</h1>
            <p className='text-sm text-brand-body'>{description}</p>
          </div>
        </div>
        <div className='space-y-4 [&_button[type=submit]]:h-11 [&_button[type=submit]]:font-medium [&_button[type=submit]]:uppercase [&_button[type=submit]]:tracking-[0.08em] [&_input:not([type=checkbox])]:h-11 [&_input:not([type=checkbox])]:bg-transparent [&_input:not([type=checkbox])]:px-5'>
          {children}
        </div>
      </div>
      <div className='relative hidden min-h-[520px] flex-col justify-between bg-brand-ink p-10 text-white md:flex'>
        <BrandLogo className='h-10 [&_polygon:last-child]:fill-white' />
        <div className='flex flex-col gap-4'>
          <p className='font-display text-[40px] font-black uppercase leading-[0.92] [font-stretch:125%]'>
            {siteConfig.name}
          </p>
          <p className='text-lg uppercase tracking-[0.08em] text-white/90'>
            {t('cardTagline')}
          </p>
          <p className='max-w-xs text-sm leading-relaxed text-white/70'>
            {t('cardPerks')}
          </p>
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
        ? 'bg-destructive/10 p-3 text-center text-sm text-destructive'
        : 'bg-brand-teal-soft p-3 text-center text-sm text-brand-ink'
    }
  >
    {children}
  </p>
);

export default AuthCard;
