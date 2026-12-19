'use client';
import { openOrdersMessage } from '@/features/users/constants';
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
  'inline-flex h-10 items-center justify-center gap-2 bg-destructive px-5 text-sm font-bold text-white transition-opacity hover:opacity-90 disabled:opacity-60';

const ConfirmButton = ({ disabled }: { disabled: boolean }) => {
  const { pending } = useFormStatus();
  return (
    <button
      type='submit'
      disabled={disabled || pending}
      className={dangerButtonClass}
    >
      {pending && <Loader className='size-4 animate-spin' />}
      Delete my account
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
  const [typed, setTyped] = useState('');
  const [state, action] = useActionState(deleteMyAccount, {
    success: false,
    message: '',
  });
  const matches = typed.trim().toLowerCase() === email.toLowerCase();

  return (
    <div className='flex flex-col gap-4'>
      <ul className='list-disc space-y-1 pl-5 text-sm text-brand-body'>
        <li>Your profile, saved address, bag and reviews are removed.</li>
        <li>Your order history is removed too.</li>
        <li>{"This can't be undone."}</li>
      </ul>

      {openOrders > 0 ? (
        <p className='rounded-lg bg-brand-orange/10 p-3 text-sm text-[#b85d0c]'>
          {openOrdersMessage(openOrders)}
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
            Delete account
          </AlertDialogTrigger>
          <AlertDialogContent>
            <form action={action} className='flex flex-col gap-4'>
              <AlertDialogHeader>
                <AlertDialogTitle>Delete your account?</AlertDialogTitle>
                <AlertDialogDescription>
                  {
                    'This permanently deletes your account and order history. To confirm, type '
                  }
                  <strong>{email}</strong>
                  {' below.'}
                </AlertDialogDescription>
              </AlertDialogHeader>
              <input
                name='confirmEmail'
                value={typed}
                onChange={(e) => setTyped(e.target.value)}
                autoComplete='off'
                aria-label='Type your email to confirm'
                placeholder={email}
                className={checkoutInputClass}
              />
              {state.message && !state.success && (
                <p role='alert' className='text-sm text-destructive'>
                  {state.message}
                </p>
              )}
              <AlertDialogFooter>
                <AlertDialogCancel type='button'>Cancel</AlertDialogCancel>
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
