import { AlertTriangleIcon, CheckIcon, XIcon } from 'lucide-react';
import { cn, formatDateTime } from '@/lib/utils';
import { orderProgress, StepState } from '@/features/orders/progress';
import type { FulfilmentStage } from '@/features/orders/channels';
import type { OrderStatus } from '@/features/orders/status';

const dot: Record<StepState, string> = {
  done: 'border-brand-teal bg-brand-teal text-white',
  current: 'border-brand-teal bg-background text-brand-teal',
  todo: 'border-border bg-background text-muted-foreground',
  problem: 'border-red-600 bg-red-50 text-red-700',
};

const STATE_TEXT: Record<StepState, string> = {
  done: 'done',
  current: 'next step',
  todo: 'not yet',
  problem: 'needs attention',
};

// Placed → Paid → Ready → Sent → Delivered, as a row of numbered dots.
// The state is spelled out for screen readers, not carried by colour alone.
const OrderProgress = ({
  order,
  className,
}: {
  order: {
    status: OrderStatus;
    fulfilment: FulfilmentStage;
    createdAt: Date;
    paidAt: Date | null;
    deliveredAt: Date | null;
  };
  className?: string;
}) => {
  const { steps, cancelled } = orderProgress(order);

  return (
    <div className={cn('space-y-2', className)}>
      <ol
        aria-label='Order progress'
        className={cn(
          'flex items-start rounded-lg border bg-background p-3',
          cancelled && 'opacity-60'
        )}
      >
        {steps.map((step, index) => (
          <li
            key={step.key}
            className='relative flex flex-1 flex-col items-center gap-1 text-center'
          >
            {/* The line to the previous step */}
            {index > 0 && (
              <span
                aria-hidden='true'
                className={cn(
                  'absolute top-3.5 right-1/2 h-0.5 w-full -translate-y-1/2',
                  step.state === 'done' ? 'bg-brand-teal' : 'bg-border'
                )}
              />
            )}
            <span
              aria-hidden='true'
              className={cn(
                'relative z-10 flex size-7 items-center justify-center rounded-full border-2 text-xs font-semibold',
                dot[step.state]
              )}
            >
              {step.state === 'done' ? (
                <CheckIcon className='size-3.5' />
              ) : step.state === 'problem' ? (
                <AlertTriangleIcon className='size-3.5' />
              ) : (
                index + 1
              )}
            </span>
            <span
              className={cn(
                'text-xs leading-tight',
                step.state === 'todo'
                  ? 'text-muted-foreground'
                  : 'font-medium text-foreground'
              )}
            >
              {step.label}
              <span className='sr-only'>: {STATE_TEXT[step.state]}</span>
            </span>
            {step.state === 'done' && step.at && (
              <span className='text-[11px] text-muted-foreground'>
                {formatDateTime(step.at).dateOnly}
              </span>
            )}
          </li>
        ))}
      </ol>
      {cancelled && (
        <p className='flex items-center gap-1.5 text-xs font-medium text-muted-foreground'>
          <XIcon className='size-3.5' aria-hidden='true' />
          This order was cancelled
        </p>
      )}
    </div>
  );
};

export default OrderProgress;
