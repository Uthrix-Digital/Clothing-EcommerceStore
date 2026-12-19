import { CheckIcon, CircleIcon } from 'lucide-react';
import { PASSWORD_RULES } from '@/features/auth/schemas';
import { cn } from '@/lib/utils';

// Live checklist of the new-password rules: each turns green once met
const PasswordRules = ({ value, id }: { value: string; id?: string }) => {
  return (
    <ul id={id} className='mt-1.5 space-y-0.5 text-xs' aria-live='polite'>
      {PASSWORD_RULES.map((rule) => {
        const met = rule.test(value);
        return (
          <li
            key={rule.key}
            className={cn(
              'flex items-center gap-1.5',
              met ? 'text-brand-teal' : 'text-muted-foreground'
            )}
          >
            {met ? (
              <CheckIcon className='size-3.5' />
            ) : (
              <CircleIcon className='size-2 mx-[3px]' />
            )}
            {rule.label}
            <span className='sr-only'>{met ? '(done)' : '(not yet)'}</span>
          </li>
        );
      })}
    </ul>
  );
};

export default PasswordRules;

// Under the confirmation field: red when it can't match, green when it does
export const PasswordMatch = ({
  id,
  mismatch,
  matched,
}: {
  id: string;
  mismatch: boolean;
  matched: boolean;
}) => {
  return (
    <p
      id={id}
      aria-live='polite'
      className={cn(
        'mt-1 flex items-center gap-1 text-xs',
        mismatch ? 'text-destructive' : 'text-brand-teal'
      )}
    >
      {mismatch && "Passwords don't match"}
      {matched && (
        <>
          <CheckIcon className='size-3.5' />
          Passwords match
        </>
      )}
    </p>
  );
};
