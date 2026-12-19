'use client';

import { useEffect, useId, useRef, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import {
  CheckCircle2,
  FileText,
  Loader,
  MessageCircle,
  Upload,
  X,
} from 'lucide-react';
import { Checkbox } from '@/components/ui/checkbox';
import BankDetails from '@/features/checkout/components/bank-details';
import {
  PAYMENT_SLIP_ACCEPT,
  PAYMENT_SLIP_ERRORS,
  paymentSlipError,
  type PaymentSlipError,
} from '@/features/checkout/bank-transfer';
import {
  setSlipSentOnWhatsApp,
  uploadOrderPaymentSlip,
} from '@/features/orders/actions';
import type { BankAccountDetails } from '@/features/bank-accounts/types';
import { useToast } from '@/hooks/use-toast';

const formatSize = (bytes: number) =>
  bytes < 1024 * 1024
    ? `${Math.max(1, Math.round(bytes / 1024))} KB`
    : `${(bytes / (1024 * 1024)).toFixed(1)} MB`;

const Step = ({
  n,
  title,
  children,
}: {
  n: number;
  title: string;
  children: React.ReactNode;
}) => (
  <section className='flex flex-col gap-3'>
    <h3 className='flex items-center gap-2 font-semibold text-brand-ink'>
      <span className='flex size-6 items-center justify-center rounded-full bg-brand-teal text-xs text-white'>
        {n}
      </span>
      {title}
    </h3>
    {children}
  </section>
);

// The customer's own unpaid bank transfer order: the only place the store's
// bank details are shown (the order page checks the owner). Step 1 is where
// to pay, step 2 the proof: upload the slip here and/or send it on WhatsApp
// with the order number, which is how the admin matches it.
const BankTransferPayment = ({
  orderId,
  orderRef,
  amount,
  accounts,
  whatsappHref,
  hasSlip,
  sentOnWhatsApp,
}: {
  orderId: string;
  orderRef: string;
  amount: string;
  accounts: BankAccountDetails[];
  whatsappHref: string | null;
  hasSlip: boolean;
  sentOnWhatsApp: boolean;
}) => {
  const router = useRouter();
  const { toast } = useToast();
  const [isPending, startTransition] = useTransition();
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState<PaymentSlipError | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const inputId = useId();
  const checkboxId = useId();

  // Thumbnail for image slips; the object URL is released when it changes
  useEffect(() => {
    if (!file || !file.type.startsWith('image/')) {
      setPreviewUrl(null);
      return;
    }
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const onFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const chosen = event.target.files?.[0] ?? null;
    // Reset so choosing the same file again still fires a change
    event.target.value = '';
    if (!chosen) return;

    const fileError = paymentSlipError(chosen);
    setError(fileError);
    setFile(fileError ? null : chosen);
  };

  const upload = () => {
    if (!file || isPending) return;
    const formData = new FormData();
    formData.set('paymentSlip', file);

    startTransition(async () => {
      const res = await uploadOrderPaymentSlip(orderId, formData);
      toast({
        variant: res.success ? 'default' : 'destructive',
        description: res.message,
      });
      if (res.success) {
        setFile(null);
        router.refresh();
      }
    });
  };

  const markWhatsApp = (sent: boolean) =>
    startTransition(async () => {
      const res = await setSlipSentOnWhatsApp(orderId, sent);
      if (!res.success || sent) {
        toast({
          variant: res.success ? 'default' : 'destructive',
          description: res.message,
        });
      }
      router.refresh();
    });

  return (
    <div className='flex flex-col gap-6'>
      {/* The admin matches a WhatsApp slip to this order by its number */}
      <div className=' border border-brand-green/40 bg-brand-green/5 px-4 py-3'>
        <p className='text-sm text-brand-ink2'>Your order number</p>
        <p className='font-mono text-2xl font-bold tracking-wider text-brand-ink'>
          {orderRef}
        </p>
      </div>

      <Step n={1} title='Transfer the exact amount'>
        {accounts.length > 0 ? (
          <BankDetails accounts={accounts} amount={amount} />
        ) : (
          <p className='text-sm text-brand-ink2'>
            Contact us on WhatsApp for our bank details.
          </p>
        )}
      </Step>

      <Step n={2} title='Send us the payment slip'>
        {hasSlip && !file && (
          <p className='flex items-center gap-2 text-sm font-semibold text-brand-green'>
            <CheckCircle2 className='size-4' />
            Slip received.{' '}
            <a
              href={`/api/orders/${orderId}/payment-slip`}
              target='_blank'
              rel='noopener noreferrer'
              className='text-brand-teal hover:underline'
            >
              View
            </a>
          </p>
        )}

        <input
          ref={inputRef}
          id={inputId}
          type='file'
          accept={PAYMENT_SLIP_ACCEPT}
          onChange={onFileChange}
          disabled={isPending}
          className='sr-only'
          aria-label='Payment slip (JPG, PNG, WebP or PDF, up to 4 MB)'
          aria-invalid={!!error}
          aria-describedby={error ? `${inputId}-error` : undefined}
        />

        {file ? (
          <div className='flex flex-col gap-3'>
            <div className='flex items-center gap-3 border border-brand-line p-3'>
              {previewUrl ? (
                // A local object URL: next/image can't optimise it
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={previewUrl}
                  alt='Payment slip preview'
                  className='size-12 shrink-0 rounded-md border border-brand-line object-cover'
                />
              ) : (
                <FileText className='size-10 shrink-0 text-brand-teal' />
              )}
              <div className='flex min-w-0 flex-1 flex-col'>
                <span className='truncate text-sm font-semibold text-brand-ink'>
                  {file.name}
                </span>
                <span className='text-xs text-brand-ink2'>
                  {formatSize(file.size)}
                </span>
              </div>
              <button
                type='button'
                onClick={() => setFile(null)}
                disabled={isPending}
                aria-label='Remove chosen slip'
                className='inline-flex size-9 shrink-0 items-center justify-center rounded-md text-brand-ink2 hover:bg-brand-red/10 hover:text-brand-red disabled:opacity-50'
              >
                <X className='size-4' />
              </button>
            </div>
            <button
              type='button'
              onClick={upload}
              disabled={isPending}
              className='flex h-12 items-center justify-center gap-2 bg-brand-teal font-bold text-white transition-opacity hover:opacity-90 disabled:opacity-70 md:h-11'
            >
              {isPending && <Loader className='size-4 animate-spin' />}
              {hasSlip ? 'Replace slip' : 'Upload slip'}
            </button>
          </div>
        ) : (
          <button
            type='button'
            onClick={() => inputRef.current?.click()}
            disabled={isPending}
            className='flex h-12 items-center justify-center gap-2 border border-dashed border-brand-teal font-bold text-brand-teal transition-colors hover:bg-brand-teal/5 disabled:opacity-50 md:h-11'
          >
            <Upload className='size-4' />
            {hasSlip ? 'Upload a different slip' : 'Upload payment slip'}
          </button>
        )}
        <p className='text-xs text-brand-ink2'>
          JPG, PNG, WebP or PDF, up to 4 MB.
        </p>
        {error && (
          <p
            id={`${inputId}-error`}
            role='alert'
            className='text-sm font-medium text-brand-red'
          >
            {PAYMENT_SLIP_ERRORS[error]}
          </p>
        )}

        {whatsappHref && (
          <>
            <p className='text-center text-sm text-brand-ink2'>or</p>
            <a
              href={whatsappHref}
              target='_blank'
              rel='noopener noreferrer'
              className='flex h-12 items-center justify-center gap-2 border border-brand-green font-bold text-brand-green transition-colors hover:bg-brand-green/10 md:h-11'
            >
              <MessageCircle className='size-4' />
              Send slip on WhatsApp
            </a>
            <div className='flex items-start gap-3'>
              <Checkbox
                id={checkboxId}
                checked={sentOnWhatsApp}
                onCheckedChange={(checked) => markWhatsApp(checked === true)}
                disabled={isPending}
                className='mt-0.5 size-5 border-brand-teal data-checked:bg-brand-teal data-checked:text-white'
              />
              <label
                htmlFor={checkboxId}
                className='cursor-pointer text-sm leading-snug text-brand-ink'
              >
                {"I've sent the payment slip on WhatsApp"}
              </label>
            </div>
          </>
        )}
      </Step>

      <p className='text-sm text-brand-ink2'>
        {
          "We'll confirm your payment once the money reaches our account, then ship your order."
        }
      </p>
    </div>
  );
};

export default BankTransferPayment;
