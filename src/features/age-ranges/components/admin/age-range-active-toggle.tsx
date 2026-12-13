'use client';

import { useTransition } from 'react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { setAgeRangeActive } from '@/features/age-ranges/actions';

// Shows or hides an age range in the store straight from the list
const AgeRangeActiveToggle = ({
  id,
  isActive,
}: {
  id: string;
  isActive: boolean;
}) => {
  const [isPending, startTransition] = useTransition();
  const { toast } = useToast();

  return (
    <Button
      type='button'
      size='sm'
      variant='outline'
      disabled={isPending}
      onClick={() =>
        startTransition(async () => {
          const res = await setAgeRangeActive(id, !isActive);
          toast({
            variant: res.success ? 'default' : 'destructive',
            description: res.message,
          });
        })
      }
    >
      {isActive ? 'Hide' : 'Show'}
    </Button>
  );
};

export default AgeRangeActiveToggle;
