'use client';

import { useTranslations } from 'next-intl';
import { useTransition } from 'react';
import { useRouter } from '@/i18n/navigation';
import { useValidationMessage } from '@/i18n/use-validation-message';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { Loader } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { updateUserAddress } from '@/features/users/actions';
import { shippingAddressSchema } from '@/features/checkout/schemas';
import { ShippingAddress } from '@/features/checkout/types';
import { shippingAddressDefaultValues } from '@/features/checkout/defaults';
import {
  ADDRESS_FIELDS,
  checkoutInputClass,
} from '@/features/checkout/components/shipping-address-form';
import {
  Field,
  primaryButtonClass,
} from '@/features/users/components/account/account-card';
import { cn } from '@/lib/utils';

// The saved delivery address that checkout pre-fills
const AddressForm = ({ address }: { address: ShippingAddress | null }) => {
  const t = useTranslations('account');
  const tCheckout = useTranslations('checkout');
  const validationMessage = useValidationMessage();
  const router = useRouter();
  const { toast } = useToast();
  const [isPending, startTransition] = useTransition();

  const form = useForm<ShippingAddress>({
    resolver: zodResolver(shippingAddressSchema),
    defaultValues: address ?? shippingAddressDefaultValues,
  });

  const onSubmit = (values: ShippingAddress) => {
    startTransition(async () => {
      const res = await updateUserAddress(values);

      toast({
        variant: res.success ? 'default' : 'destructive',
        description: res.message,
      });

      if (res.success) {
        form.reset(values);
        router.refresh();
      }
    });
  };

  return (
    <form
      onSubmit={form.handleSubmit(onSubmit)}
      className='flex flex-col gap-5'
    >
      <div className='grid grid-cols-1 gap-x-4 gap-y-5 sm:grid-cols-2'>
        {ADDRESS_FIELDS.map((f) => {
          const error = validationMessage(
            form.formState.errors[f.name]?.message
          );
          const id = `address-${f.name}`;
          return (
            <Field
              key={f.name}
              label={`${tCheckout(`fields.${f.name}.label`)} *`}
              htmlFor={id}
              className={cn(!f.half && 'sm:col-span-2')}
            >
              <input
                id={id}
                placeholder={tCheckout(`fields.${f.name}.placeholder`)}
                autoComplete={f.autoComplete}
                aria-invalid={!!error}
                className={checkoutInputClass}
                {...form.register(f.name)}
              />
              {error && <p className='text-sm text-destructive'>{error}</p>}
            </Field>
          );
        })}
      </div>
      <div>
        <button
          type='submit'
          disabled={isPending || !form.formState.isDirty}
          className={primaryButtonClass}
        >
          {isPending && <Loader className='size-4 animate-spin' />}
          {t('saveAddress')}
        </button>
      </div>
    </form>
  );
};

export default AddressForm;
