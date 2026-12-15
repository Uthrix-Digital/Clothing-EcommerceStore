import { useTranslations } from 'next-intl';
import { BadgeCheckIcon, CircleAlertIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

// "Verified" / "Not verified" pill, sized to sit inside an input or next to
// a value
const VerifiedBadge = ({
  verified,
  className,
}: {
  verified: boolean;
  className?: string;
}) => {
  const t = useTranslations('account.badge');
  return verified ? (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full bg-brand-green/10 px-2 py-0.5 text-[11px] font-bold text-[#1b8a09]',
        className
      )}
    >
      <BadgeCheckIcon className='size-3.5' aria-hidden='true' />
      {t('verified')}
    </span>
  ) : (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-bold text-amber-800',
        className
      )}
    >
      <CircleAlertIcon className='size-3.5' aria-hidden='true' />
      {t('notVerified')}
    </span>
  );
};

export default VerifiedBadge;
