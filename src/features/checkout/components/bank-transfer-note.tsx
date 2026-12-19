import { Lock } from 'lucide-react';

// What happens with a bank transfer, shown before the order is placed. The
// bank details themselves are only shown to the customer on their order page
// once the order exists (features/orders/components/bank-transfer-payment.tsx),
// so browsing the store or starting checkout never reveals them.
const BankTransferNote = () => {
  return (
    <div className='flex gap-3 bg-brand-teal/5 px-4 py-3 text-sm text-brand-ink2'>
      <Lock className='mt-0.5 size-4 shrink-0 text-brand-teal' />
      <p>
        {
          "Once you place your order, we'll show you our bank details and the exact amount to transfer. Then upload the payment slip on your order page, or send it to us on WhatsApp with your order number."
        }
      </p>
    </div>
  );
};

export default BankTransferNote;
