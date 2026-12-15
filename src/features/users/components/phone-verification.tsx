'use client';

import { useValidationMessage } from '@/i18n/use-validation-message';
import { useTranslations } from 'next-intl';
import { useEffect, useState, useTransition } from 'react';
import { useRouter } from '@/i18n/navigation';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { Loader, MessageSquareIcon } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { confirmPhoneCode, requestPhoneCode } from '@/features/users/actions';
import { phoneCodeSchema } from '@/features/users/schemas';
import { OTP_LENGTH } from '@/features/users/phone-otp';
import { checkoutInputClass } from '@/features/checkout/components/shipping-address-form';
import {
  outlineButtonClass,
  primaryButtonClass,
} from '@/features/users/components/account/account-card';
import { formatPhone } from '@/lib/phone';

type FormValues = z.input<typeof phoneCodeSchema>;

// Seconds left until `until` (a timestamp), ticking down once a second
function useCountdown(until: number) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (until <= Date.now()) return;
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [until]);
  return Math.max(0, Math.ceil((until - now) / 1000));
}

// Verify the saved phone number: text a code, then type it in
const PhoneVerification = ({ phone }: { phone: string }) => {
  const t = useTranslations('account.verify');
  const validationMessage = useValidationMessage();
  const router = useRouter();
  const { toast } = useToast();
  const [codeSent, setCodeSent] = useState(false);
  const [resendAt, setResendAt] = useState(0);
  const [isSending, startSending] = useTransition();
  const [isVerifying, startVerifying] = useTransition();
  const wait = useCountdown(resendAt);

  const form = useForm<FormValues>({
    resolver: zodResolver(phoneCodeSchema),
    defaultValues: { code: '' },
  });

  const sendCode = () => {
    startSending(async () => {
      const res = await requestPhoneCode();
      if (res.retryAfter) setResendAt(Date.now() + res.retryAfter * 1000);
      toast({
        variant: res.success ? 'default' : 'destructive',
        description: res.message,
      });
      if (res.success) {
        setCodeSent(true);
        form.reset({ code: '' });
        form.setFocus('code');
      }
    });
  };

  const onSubmit = (values: FormValues) => {
    startVerifying(async () => {
      const res = await confirmPhoneCode(values);
      if (!res.success) {
        form.setError('code', { message: res.message });
        return;
      }
      toast({ description: res.message });
      router.refresh();
    });
  };

  const codeError = validationMessage(form.formState.errors.code?.message);

  return (
    <div className='flex flex-col gap-4 rounded-[10px] border border-brand-line bg-[#f7f7f6] p-4'>
      <div className='flex items-start gap-3'>
        <MessageSquareIcon
          className='mt-0.5 size-5 shrink-0 text-brand-teal'
          aria-hidden='true'
        />
        <p className='text-sm text-brand-body'>
          {codeSent ? (
            t.rich('codeSent', {
              length: OTP_LENGTH,
              phone: formatPhone(phone),
              strong: (chunks) => (
                <span className='font-semibold text-brand-ink'>{chunks}</span>
              ),
            })
          ) : (
            t.rich('intro', {
              phone: formatPhone(phone),
              strong: (chunks) => (
                <span className='font-semibold text-brand-ink'>{chunks}</span>
              ),
            })
          )}
        </p>
      </div>

      {codeSent ? (
        <form
          onSubmit={form.handleSubmit(onSubmit)}
          className='flex flex-col gap-3 sm:flex-row sm:items-start'
        >
          <div className='flex flex-col gap-1 sm:w-44'>
            <label htmlFor='phone-code' className='sr-only'>
              {t('code')}
            </label>
            <input
              id='phone-code'
              inputMode='numeric'
              autoComplete='one-time-code'
              maxLength={OTP_LENGTH + 2}
              placeholder='123456'
              aria-invalid={!!codeError}
              className={`${checkoutInputClass} tracking-[0.3em]`}
              {...form.register('code')}
            />
            {codeError && (
              <p className='text-sm text-destructive'>{codeError}</p>
            )}
          </div>
          <button
            type='submit'
            disabled={isVerifying}
            className={primaryButtonClass}
          >
            {isVerifying && <Loader className='size-4 animate-spin' />}
            {t('verify')}
          </button>
          <button
            type='button'
            onClick={sendCode}
            disabled={isSending || wait > 0}
            className={outlineButtonClass}
          >
            {isSending && <Loader className='size-4 animate-spin' />}
            {wait > 0 ? t('resendIn', { seconds: wait }) : t('resend')}
          </button>
        </form>
      ) : (
        <div>
          <button
            type='button'
            onClick={sendCode}
            disabled={isSending || wait > 0}
            className={primaryButtonClass}
          >
            {isSending && <Loader className='size-4 animate-spin' />}
            {wait > 0 ? t('sendIn', { seconds: wait }) : t('send')}
          </button>
        </div>
      )}
    </div>
  );
};

export default PhoneVerification;
