'use client';
import { useTranslations } from 'next-intl';
import { useRouter } from '@/i18n/navigation';
import { useToast } from '@/hooks/use-toast';
import { useTransition } from 'react';
import { paymentMethodSchema } from '@/features/checkout/schemas';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  BANK_TRANSFER,
  CASH_ON_DELIVERY,
  DEFAULT_PAYMENT_METHOD,
  isBankTransfer,
  isOfferedPaymentMethod,
} from '@/features/checkout/payment-methods';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Banknote, Landmark, Loader } from 'lucide-react';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { updateUserPaymentMethod } from '@/features/users/actions';
import { track } from '@/features/analytics/track';
import CheckoutCard from '@/features/checkout/components/checkout-card';
import BankTransferNote from '@/features/checkout/components/bank-transfer-note';
import { cn } from '@/lib/utils';

// Label and hint: checkout.methods.<method>
const METHOD_ICONS: Record<string, React.ComponentType<{ className?: string }>> =
  {
    [CASH_ON_DELIVERY]: Banknote,
    [BANK_TRANSFER]: Landmark,
  };

const PaymentMethodForm = ({
  preferredPaymentMethod,
  paymentMethods,
}: {
  preferredPaymentMethod: string | null;
  // The methods offered right now (getAvailablePaymentMethods)
  paymentMethods: string[];
}) => {
  const t = useTranslations('checkout');
  const router = useRouter();
  const { toast } = useToast();

  const form = useForm<z.infer<typeof paymentMethodSchema>>({
    resolver: zodResolver(paymentMethodSchema),
    defaultValues: {
      // A saved method the store no longer offers falls back to the default
      type:
        preferredPaymentMethod &&
        paymentMethods.includes(preferredPaymentMethod)
          ? preferredPaymentMethod
          : DEFAULT_PAYMENT_METHOD,
    },
  });

  const [isPending, startTransition] = useTransition();
  const selectedMethod = form.watch('type');

  const onSubmit = async (values: z.infer<typeof paymentMethodSchema>) => {
    startTransition(async () => {
      const res = await updateUserPaymentMethod(values);

      if (!res.success) {
        toast({
          variant: 'destructive',
          description: res.message,
        });
        return;
      }

      track({ name: 'add_payment_info', paymentType: values.type });
      router.push('/place-order');
    });
  };

  return (
    <CheckoutCard title={t('payment')} subtitle={t('paymentSubtitle')}>
      <Form {...form}>
        <form
          method='post'
          className='flex flex-col gap-6'
          onSubmit={form.handleSubmit(onSubmit)}
        >
          <FormField
            control={form.control}
            name='type'
            render={({ field }) => (
              <FormItem>
                <FormControl>
                  <RadioGroup
                    value={field.value}
                    onValueChange={field.onChange}
                    className='flex flex-col gap-3'
                  >
                    {paymentMethods.map((paymentMethod) => {
                      const info = isOfferedPaymentMethod(paymentMethod)
                        ? {
                            label: t(`methods.${paymentMethod}.label`),
                            hint: t(`methods.${paymentMethod}.hint`),
                          }
                        : { label: paymentMethod, hint: '' };
                      const Icon = METHOD_ICONS[paymentMethod] ?? Banknote;
                      const selected = field.value === paymentMethod;
                      return (
                        <FormItem
                          key={paymentMethod}
                          className={cn(
                            'flex items-center gap-3 space-y-0 rounded-[10px] border px-4 py-3.5 transition-colors',
                            selected
                              ? 'border-brand-teal bg-brand-teal/5'
                              : 'border-brand-line'
                          )}
                        >
                          <FormControl>
                            <RadioGroupItem
                              value={paymentMethod}
                              className='border-brand-teal text-brand-teal'
                            />
                          </FormControl>
                          <FormLabel className='flex flex-1 cursor-pointer items-center justify-between gap-3 font-normal'>
                            <span className='flex flex-col gap-0.5'>
                              <span className='text-base font-semibold text-brand-ink'>
                                {info.label}
                              </span>
                              {info.hint && (
                                <span className='text-xs text-brand-ink2'>
                                  {info.hint}
                                </span>
                              )}
                            </span>
                            <Icon className='size-6 shrink-0 text-brand-teal' />
                          </FormLabel>
                        </FormItem>
                      );
                    })}
                  </RadioGroup>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {isBankTransfer(selectedMethod) && <BankTransferNote />}

          <button
            type='submit'
            disabled={isPending}
            className='flex h-12 items-center justify-center gap-2 rounded-full bg-brand-teal md:h-11 font-bold text-white transition-opacity hover:opacity-90 disabled:opacity-70'
          >
            {isPending && <Loader className='size-4 animate-spin' />}
            {t('continueToReview')}
          </button>
        </form>
      </Form>
    </CheckoutCard>
  );
};

export default PaymentMethodForm;
