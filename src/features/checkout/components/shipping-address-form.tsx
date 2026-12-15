'use client';

import { useTranslations } from 'next-intl';
import { useRouter } from '@/i18n/navigation';
import { useToast } from '@/hooks/use-toast';
import { useTransition } from 'react';
import {
  CheckoutDetailsInput,
  ShippingAddress,
} from '@/features/checkout/types';
import { checkoutDetailsSchema } from '@/features/checkout/schemas';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, SubmitHandler } from 'react-hook-form';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Loader } from 'lucide-react';
import { updateCheckoutDetails } from '@/features/users/actions';
import { checkoutDetailsDefaultValues } from '@/features/checkout/defaults';
import VerifiedBadge from '@/features/users/components/verified-badge';
import { formatPhone } from '@/lib/phone';
import CheckoutCard from '@/features/checkout/components/checkout-card';
import { cn } from '@/lib/utils';

type FormValues = CheckoutDetailsInput;

// Field layout from the "Delivery info" design (also used on the account
// page). Labels and placeholders: checkout.fields.<name>
export const ADDRESS_FIELDS: {
  name: 'fullName' | 'streetAddress' | 'city' | 'postalCode' | 'country';
  autoComplete: string;
  half?: boolean;
}[] = [
  { name: 'fullName', autoComplete: 'name' },
  { name: 'streetAddress', autoComplete: 'street-address' },
  { name: 'city', autoComplete: 'address-level2', half: true },
  { name: 'postalCode', autoComplete: 'postal-code', half: true },
  { name: 'country', autoComplete: 'country-name' },
];

// 16px text below md: iOS zooms into any field with smaller text
export const checkoutInputClass =
  'h-12 w-full rounded-xl border border-brand-line bg-white px-4 text-base text-brand-navy md:h-11 md:text-sm placeholder:text-brand-gray focus:border-brand-teal focus:outline-none focus:ring-2 focus:ring-brand-teal/15';

// The address and phone are prefilled from the account; saving updates it
const ShippingAddressForm = ({
  address,
  phoneNumber,
  phoneNumberVerified,
}: {
  address: ShippingAddress | null;
  phoneNumber: string | null;
  phoneNumberVerified: boolean;
}) => {
  const t = useTranslations('checkout');
  const router = useRouter();
  const { toast } = useToast();

  const form = useForm<FormValues>({
    resolver: zodResolver(checkoutDetailsSchema),
    defaultValues: {
      ...checkoutDetailsDefaultValues,
      ...address,
      phone: phoneNumber ? formatPhone(phoneNumber) : '',
    },
  });
  const phoneEdited = !!form.formState.dirtyFields.phone;

  const [isPending, startTransition] = useTransition();

  const onSubmit: SubmitHandler<FormValues> = async (values) => {
    startTransition(async () => {
      const res = await updateCheckoutDetails(values);

      if (!res.success) {
        toast({
          variant: 'destructive',
          description: res.message,
        });
        return;
      }

      router.push('/payment-method');
    });
  };

  return (
    <CheckoutCard title={t('deliveryInfo')}>
      <Form {...form}>
        <form
          method='post'
          className='flex flex-col gap-6'
          onSubmit={form.handleSubmit(onSubmit)}
        >
          <div className='grid grid-cols-1 gap-x-4 gap-y-5 sm:grid-cols-2'>
            {ADDRESS_FIELDS.map((f) => (
              <FormField
                key={f.name}
                control={form.control}
                name={f.name}
                render={({ field }) => (
                  <FormItem
                    className={cn('space-y-2', !f.half && 'sm:col-span-2')}
                  >
                    <FormLabel className='text-base font-normal text-brand-ink'>
                      {t(`fields.${f.name}.label`)} *
                    </FormLabel>
                    <FormControl>
                      <input
                        {...field}
                        value={field.value ?? ''}
                        placeholder={t(`fields.${f.name}.placeholder`)}
                        autoComplete={f.autoComplete}
                        className={checkoutInputClass}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            ))}
            <FormField
              control={form.control}
              name='phone'
              render={({ field }) => (
                <FormItem className='space-y-2 sm:col-span-2'>
                  <FormLabel className='text-base font-normal text-brand-ink'>
                    {t('phone')} *
                  </FormLabel>
                  <div className='relative'>
                    <FormControl>
                      <input
                        {...field}
                        type='tel'
                        inputMode='tel'
                        placeholder='077 123 4567'
                        autoComplete='tel'
                        className={cn(checkoutInputClass, 'pr-28')}
                      />
                    </FormControl>
                    {phoneNumber && !phoneEdited && (
                      <VerifiedBadge
                        verified={phoneNumberVerified}
                        className='absolute right-2 top-1/2 -translate-y-1/2'
                      />
                    )}
                  </div>
                  <p className='text-xs text-brand-gray'>
                    {t('phoneHint')}
                  </p>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
          <button
            type='submit'
            disabled={isPending}
            className='flex h-12 items-center justify-center gap-2 rounded-full bg-brand-teal md:h-11 font-bold text-white transition-opacity hover:opacity-90 disabled:opacity-70'
          >
            {isPending && <Loader className='size-4 animate-spin' />}
            {t('continueToPayment')}
          </button>
        </form>
      </Form>
    </CheckoutCard>
  );
};

export default ShippingAddressForm;
