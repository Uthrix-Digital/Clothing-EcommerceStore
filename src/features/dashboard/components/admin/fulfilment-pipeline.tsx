import Link from 'next/link';
import { cn, formatCurrency, formatNumber } from '@/lib/utils';
import { FULFILMENT_STAGE_LABELS } from '@/features/orders/channels';
import type { PipelineStage } from '@/features/dashboard/types';

// Open orders by fulfilment stage, left to right in the order work moves.
// Each stage links to its orders. Bars compare stages with the busiest one.
const FulfilmentPipeline = ({ stages }: { stages: PipelineStage[] }) => {
  const busiest = Math.max(1, ...stages.map((s) => s.orders));
  const total = stages.reduce((n, s) => n + s.orders, 0);

  if (total === 0) {
    return (
      <p className='py-6 text-center text-sm text-muted-foreground'>
        No open orders right now
      </p>
    );
  }

  return (
    <ol className='grid gap-2 sm:grid-cols-3 xl:grid-cols-6'>
      {stages.map((stage) => {
        const problem = stage.stage === 'FAILED_DELIVERY' && stage.orders > 0;
        return (
          <li key={stage.stage}>
            <Link
              href={`/admin/orders?status=open&fulfilment=${stage.stage}`}
              className={cn(
                'flex h-full flex-col gap-1 rounded-lg border bg-background p-3 transition-colors hover:border-brand-teal',
                problem && 'border-red-300 bg-red-50/50'
              )}
            >
              <span className='text-xs font-medium text-muted-foreground'>
                {FULFILMENT_STAGE_LABELS[stage.stage]}
              </span>
              <span className='text-2xl font-bold tabular-nums'>
                {formatNumber(stage.orders)}
              </span>
              <span className='h-1.5 rounded-full bg-muted' aria-hidden='true'>
                <span
                  className={cn(
                    'block h-full rounded-full',
                    problem ? 'bg-red-500' : 'bg-brand-teal'
                  )}
                  style={{
                    width: `${stage.orders === 0 ? 0 : Math.max((stage.orders / busiest) * 100, 4)}%`,
                  }}
                />
              </span>
              <span className='text-xs text-muted-foreground'>
                {stage.orders === 0
                  ? 'None'
                  : [
                      formatCurrency(stage.value, { cents: false }),
                      stage.unpaid > 0 &&
                        `${formatNumber(stage.unpaid)} unpaid`,
                    ]
                      .filter(Boolean)
                      .join(' · ')}
              </span>
            </Link>
          </li>
        );
      })}
    </ol>
  );
};

export default FulfilmentPipeline;
