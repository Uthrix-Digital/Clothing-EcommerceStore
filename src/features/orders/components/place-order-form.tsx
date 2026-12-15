'use client';

import { useTranslations } from 'next-intl';
import { useTransition } from 'react';
import { useRouter } from '@/i18n/navigation';
import { Loader, WifiOff } from 'lucide-react';
import { createOrder } from '@/features/orders/actions';
import { useIsOffline } from '@/features/pwa/use-offline';
import { useToast } from '@/hooks/use-toast';

// `paymentMethod` is the method the page showed; createOrder refuses the
// order if it changed since (e.g. in another tab), so the customer always
// places the order they reviewed.
const PlaceOrderForm = ({ paymentMethod }: { paymentMethod: string }) => {
  const t = useTranslations('orders');
  const router = useRouter();
  const { toast } = useToast();
  const offline = useIsOffline();
  const [isPending, startTransition] = useTransition();

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (offline || isPending) return;

    const formData = new FormData();
    formData.set('paymentMethod', paymentMethod);

    startTransition(async () => {
      const res = await createOrder(formData);
      if (!res.success) {
        toast({ variant: 'destructive', description: res.message });
      }
      if (res.redirectTo) {
        router.push(res.redirectTo);
        // Sent back to this page (the payment method changed): show the
        // current state
        if (res.redirectTo === '/place-order') router.refresh();
      }
    });
  };

  return (
    <form onSubmit={handleSubmit} className='w-full'>
      {/* Disabled while the order is being placed (no double orders) and
          while offline (it could not reach the store) */}
      <button
        disabled={isPending || offline}
        className='flex h-12 w-full items-center justify-center gap-2 rounded-full bg-brand-teal font-bold text-white transition-opacity hover:opacity-90 disabled:opacity-70 md:h-11'
      >
        {isPending && <Loader className='size-4 animate-spin' />}
        {offline && !isPending && <WifiOff className='size-4' />}
        {offline && !isPending ? t('waitingConnection') : t('placeOrder')}
      </button>
    </form>
  );
};

export default PlaceOrderForm;
