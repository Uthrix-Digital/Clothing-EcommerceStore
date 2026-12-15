'use client';

import { useValidationMessage } from '@/i18n/use-validation-message';
import { useTranslations } from 'next-intl';
import { useTransition } from 'react';
import { useRouter } from '@/i18n/navigation';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { Loader } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { updateProfile } from '@/features/users/actions';
import { accountDetailsSchema } from '@/features/users/schemas';
import { checkoutInputClass } from '@/features/checkout/components/shipping-address-form';
import {
  Field,
  primaryButtonClass,
} from '@/features/users/components/account/account-card';
import VerifiedBadge from '@/features/users/components/verified-badge';
import PhoneVerification from '@/features/users/components/phone-verification';
import { formatPhone, isSmsCapable } from '@/lib/phone';

type FormValues = z.input<typeof accountDetailsSchema>;

// Name and phone are editable; the email is the sign-in identity and stays
// read-only. A saved phone that isn't verified yet gets the verify panel,
// once texts can be sent.
const ProfileForm = ({
  name,
  email,
  emailVerified,
  phoneNumber,
  phoneNumberVerified,
  canVerifyPhone,
}: {
  name: string;
  email: string;
  emailVerified: boolean;
  phoneNumber: string | null;
  phoneNumberVerified: boolean;
  /** False until an SMS provider is set up: the number stays unverified */
  canVerifyPhone: boolean;
}) => {
  const t = useTranslations('account.profile');
  const validationMessage = useValidationMessage();
  const router = useRouter();
  const { toast } = useToast();
  const [isPending, startTransition] = useTransition();

  const form = useForm<FormValues>({
    resolver: zodResolver(accountDetailsSchema),
    defaultValues: {
      name,
      email,
      phone: phoneNumber ? formatPhone(phoneNumber) : '',
    },
  });

  const onSubmit = (values: FormValues) => {
    startTransition(async () => {
      const res = await updateProfile(values);

      toast({
        variant: res.success ? 'default' : 'destructive',
        description: res.message,
      });

      if (res.success) {
        // zodResolver submits the parsed values: the phone is E.164 or null
        form.reset({
          ...values,
          phone: values.phone ? formatPhone(values.phone) : '',
        });
        // Re-render the header, sidebar and phone state
        router.refresh();
      }
    });
  };

  const nameError = validationMessage(form.formState.errors.name?.message);
  const phoneError = validationMessage(form.formState.errors.phone?.message);
  // The badge describes the saved number, so hide it while it's being edited
  const phoneEdited = !!form.formState.dirtyFields.phone;

  return (
    <div className='flex flex-col gap-5'>
      <form
        onSubmit={form.handleSubmit(onSubmit)}
        className='flex flex-col gap-5'
      >
        <div className='grid gap-5 sm:grid-cols-2'>
          <Field label={t('fullName')} htmlFor='profile-name'>
            <input
              id='profile-name'
              autoComplete='name'
              aria-invalid={!!nameError}
              className={checkoutInputClass}
              {...form.register('name')}
            />
            {nameError && (
              <p className='text-sm text-destructive'>{nameError}</p>
            )}
          </Field>
          <Field
            label={t('email')}
            htmlFor='profile-email'
            hint={t('emailHint')}
          >
            <div className='relative'>
              <input
                id='profile-email'
                value={email}
                readOnly
                className={`${checkoutInputClass} cursor-not-allowed bg-[#f7f7f6] pr-24 text-brand-body`}
              />
              {emailVerified && (
                <VerifiedBadge
                  verified
                  className='absolute right-2 top-1/2 -translate-y-1/2'
                />
              )}
            </div>
          </Field>
          <Field
            label={t('phone')}
            htmlFor='profile-phone'
            hint={t('phoneHint')}
          >
            <div className='relative'>
              <input
                id='profile-phone'
                type='tel'
                inputMode='tel'
                autoComplete='tel'
                placeholder='077 123 4567'
                aria-invalid={!!phoneError}
                className={`${checkoutInputClass} pr-28`}
                {...form.register('phone')}
              />
              {phoneNumber && !phoneEdited && (
                <VerifiedBadge
                  verified={phoneNumberVerified}
                  className='absolute right-2 top-1/2 -translate-y-1/2'
                />
              )}
            </div>
            {phoneError && (
              <p className='text-sm text-destructive'>{phoneError}</p>
            )}
          </Field>
        </div>
        <div>
          <button
            type='submit'
            disabled={isPending || !form.formState.isDirty}
            className={primaryButtonClass}
          >
            {isPending && <Loader className='size-4 animate-spin' />}
            {t('save')}
          </button>
        </div>
      </form>

      {canVerifyPhone &&
        phoneNumber &&
        !phoneNumberVerified &&
        !phoneEdited &&
        (isSmsCapable(phoneNumber) ? (
          // key: a new number starts the panel afresh
          <PhoneVerification key={phoneNumber} phone={phoneNumber} />
        ) : (
          <p className='text-sm text-brand-body'>
            {t('mobileOnly')}
          </p>
        ))}
    </div>
  );
};

export default ProfileForm;
