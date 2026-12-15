'use client';

import { RotateCw } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';

const RetryButton = () => {
  const t = useTranslations('pwa');

  return (
    <Button
      size='lg'
      className='rounded-full bg-brand-teal px-8 font-bold hover:bg-brand-teal/90'
      onClick={() => window.location.reload()}
    >
      <RotateCw />
      {t('tryAgain')}
    </Button>
  );
};

export default RetryButton;
