'use client';

import { useTranslations } from 'next-intl';
import { useEffect, useState } from 'react';
import { Check, Copy } from 'lucide-react';
import type { BankAccountDetails } from '@/features/bank-accounts/types';
import { formatCurrency } from '@/lib/utils';

const CopyButton = ({ value, label }: { value: string; label: string }) => {
  const t = useTranslations('checkout');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 1500);
    return () => clearTimeout(timer);
  }, [copied]);

  return (
    <button
      type='button'
      onClick={() =>
        // Clipboard needs a secure context; without it the value stays
        // selectable on the page
        navigator.clipboard
          ?.writeText(value)
          .then(() => setCopied(true))
          .catch(() => {})
      }
      aria-label={copied ? t('copied', { label }) : t('copy', { label })}
      className='inline-flex size-8 shrink-0 items-center justify-center rounded-md text-brand-teal hover:bg-brand-teal/10'
    >
      {copied ? <Check className='size-4' /> : <Copy className='size-4' />}
    </button>
  );
};

const Row = ({
  label,
  value,
  copy,
}: {
  label: string;
  value: string;
  copy?: string;
}) => (
  <div className='flex min-h-11 items-center justify-between gap-3 py-1.5'>
    <dt className='text-brand-ink2'>{label}</dt>
    <dd className='flex items-center gap-1 text-right font-semibold text-brand-ink'>
      <span className='break-all'>{value}</span>
      {copy && <CopyButton value={copy} label={label} />}
    </dd>
  </div>
);

// The store's bank accounts (managed on /admin/bank-accounts), and the amount
// to transfer when it is known. Account numbers and the amount can be copied
// for the banking app.
const BankDetails = ({
  accounts,
  amount,
}: {
  accounts: BankAccountDetails[];
  amount?: string;
}) => {
  const t = useTranslations('checkout.bank');
  return (
    <div className='flex flex-col gap-3'>
      {amount && (
        <dl className='rounded-[10px] bg-brand-teal/5 px-4 py-1 text-sm'>
          {/* Copy the plain number: banking apps don't accept "Rs" or commas */}
          <Row
            label={t('amount')}
            value={formatCurrency(amount)}
            copy={amount}
          />
        </dl>
      )}
      {accounts.length > 1 && (
        <p className='text-sm text-brand-ink2'>
          {t('anyAccount')}
        </p>
      )}
      {accounts.map((account) => (
        <dl
          key={account.id}
          className='flex flex-col divide-y divide-brand-line rounded-[10px] bg-brand-teal/5 px-4 py-1 text-sm'
        >
          <Row label={t('bank')} value={account.bankName} />
          {account.branch && <Row label={t('branch')} value={account.branch} />}
          <Row label={t('accountName')} value={account.accountName} />
          <Row
            label={t('accountNumber')}
            value={account.accountNumber}
            copy={account.accountNumber.replace(/[\s-]/g, '')}
          />
        </dl>
      ))}
    </div>
  );
};

export default BankDetails;
