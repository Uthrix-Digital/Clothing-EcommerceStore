'use client';

import { useTranslations } from 'next-intl';
import { useActionState, useState } from 'react';
import { useFormStatus } from 'react-dom';
import { Loader, Trash2Icon } from 'lucide-react';
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { deleteMyAccount } from '@/features/users/actions';
import { checkoutInputClass } from '@/features/checkout/components/shipping-address-form';

const dangerButtonClass =
  'inline-flex h-10 items-center justify-center gap-2 rounded-full bg-destructive px-5 text-sm font-bold text-white transition-opacity hover:opacity-90 disabled:opacity-60';

const ConfirmButton = ({ disabled }: { disabled: boolean }) => {
  const t = useTranslations('account.delete');
  const { pending } = useFormStatus();
  return (
    <button
      type='submit'
      disabled={disabled || pending}
      className={dangerButtonClass}
    >
      {pending && <Loader className='size-4 animate-spin' />}
      {t('confirmButton')}
    </button>
  );
};

// On success the action signs the user out and redirects home
const DeleteAccount = ({
  email,
  openOrders,
}: {
  email: string;
  openOrders: number;
}) => {
  const t = useTranslations('account.delete');
  const tCommon = useTranslations('common');
  const [typed, setTyped] = useState('');
  const [state, action] = useActionState(deleteMyAccount, {
    success: false,
    message: '',
  });
  const matches = typed.trim().toLowerCase() === email.toLowerCase();

  return (
    <div className='flex flex-col gap-4'>
      <ul className='list-disc space-y-1 pl-5 text-sm text-brand-body'>
        <li>{t('profileRemoved')}</li>
        <li>{t('historyRemoved')}</li>
        <li>{t('cantUndo')}</li>
      </ul>

      {openOrders > 0 ? (
        <p className='rounded-lg bg-brand-orange/10 p-3 text-sm text-[#b85d0c]'>
          {t('openOrders', { count: openOrders })}
        </p>
      ) : (
        <AlertDialog onOpenChange={(open) => !open && setTyped('')}>
          <AlertDialogTrigger
            render={
              <button
                type='button'
                className={`${dangerButtonClass} self-start`}
              />
            }
          >
            <Trash2Icon className='size-4' aria-hidden='true' />
            {t('button')}
          </AlertDialogTrigger>
          <AlertDialogContent>
            <form action={action} className='flex flex-col gap-4'>
              <AlertDialogHeader>
                <AlertDialogTitle>{t('dialogTitle')}</AlertDialogTitle>
                <AlertDialogDescription>
                  {t.rich('dialogDescription', {
                    email,
                    strong: (chunks) => <strong>{chunks}</strong>,
                  })}
                </AlertDialogDescription>
              </AlertDialogHeader>
              <input
                name='confirmEmail'
                value={typed}
                onChange={(e) => setTyped(e.target.value)}
                autoComplete='off'
                aria-label={t('typeEmail')}
                placeholder={email}
                className={checkoutInputClass}
              />
              {state.message && !state.success && (
                <p role='alert' className='text-sm text-destructive'>
                  {state.message}
                </p>
              )}
              <AlertDialogFooter>
                <AlertDialogCancel type='button'>
                  {tCommon('cancel')}
                </AlertDialogCancel>
                <ConfirmButton disabled={!matches} />
              </AlertDialogFooter>
            </form>
          </AlertDialogContent>
        </AlertDialog>
      )}
    </div>
  );
};

export default DeleteAccount;
