import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { cn } from '@/lib/utils';
import { LongArrow } from '@/features/home/components/long-arrow';

// "Go To Shop" grey block with a long arrow, from the design
const GoToShop = ({
  className,
  href = '/search',
  label,
}: {
  className?: string;
  href?: string;
  label?: string;
}) => {
  const t = useTranslations('home.hero');
  return (
    <Link
      href={href}
      className={cn('btn-pill group h-10 justify-between px-6', className)}
    >
      {label ?? t('goToShop')}
      <LongArrow className='transition-transform group-hover:translate-x-1' />
    </Link>
  );
};

export default GoToShop;
