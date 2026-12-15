import { useTranslations } from 'next-intl';
import { Lock } from 'lucide-react';

// What happens with a bank transfer, shown before the order is placed. The
// bank details themselves are only shown to the customer on their order page
// once the order exists (features/orders/components/bank-transfer-payment.tsx),
// so browsing the store or starting checkout never reveals them.
const BankTransferNote = () => {
  const t = useTranslations('checkout');
  return (
  <div className='flex gap-3 rounded-[10px] bg-brand-teal/5 px-4 py-3 text-sm text-brand-ink2'>
    <Lock className='mt-0.5 size-4 shrink-0 text-brand-teal' />
    <p>
      {t('bankTransferNote')}
    </p>
  </div>
  );
};

export default BankTransferNote;
