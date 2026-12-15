'use client';

import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { EyeIcon, EyeOffIcon } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';

type PasswordInputProps = Omit<React.ComponentProps<'input'>, 'type'> & {
  // Render a plain <input> styled only by className (forms that don't use
  // the shadcn Input, e.g. the account page)
  plain?: boolean;
};

// Password field with an eye button to show or hide what was typed
const PasswordInput = ({ className, plain, ...props }: PasswordInputProps) => {
  const t = useTranslations('common');
  const [visible, setVisible] = useState(false);
  const Field = plain ? 'input' : Input;

  return (
    <div className='relative'>
      <Field
        {...props}
        type={visible ? 'text' : 'password'}
        // pr: room for the button; ms-reveal: hide Edge's own eye
        className={cn(className, 'pr-11 [&::-ms-reveal]:hidden')}
      />
      <button
        type='button'
        onClick={() => setVisible((v) => !v)}
        aria-label={visible ? t('hidePassword') : t('showPassword')}
        aria-pressed={visible}
        aria-controls={props.id}
        className='absolute inset-y-0 right-0 flex w-11 items-center justify-center rounded-r-full text-muted-foreground transition-colors hover:text-foreground focus-visible:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring/50'
      >
        {visible ? (
          <EyeOffIcon className='size-[18px]' />
        ) : (
          <EyeIcon className='size-[18px]' />
        )}
      </button>
    </div>
  );
};

export default PasswordInput;
