'use client';

import { RotateCw } from 'lucide-react';
import { Button } from '@/components/ui/button';

const RetryButton = () => {
  return (
    <Button
      size='lg'
      className=' bg-brand-teal px-8 font-bold hover:bg-brand-teal/90'
      onClick={() => window.location.reload()}
    >
      <RotateCw />
      Try again
    </Button>
  );
};

export default RetryButton;
