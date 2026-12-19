import { cn, formatNumber } from '@/lib/utils';
import { LOW_STOCK_THRESHOLD } from '@/features/products/constants';

// A full bar means plenty: four times the low-stock line or more
const FULL_AT = LOW_STOCK_THRESHOLD * 4;

// Stock on the admin products list: the count, a status word and a bar.
// The word carries the status, so the colour is never the only signal.
const StockLevel = ({ stock }: { stock: number }) => {
  const level =
    stock <= 0 ? 'out' : stock <= LOW_STOCK_THRESHOLD ? 'low' : 'ok';

  return (
    <div className='w-28 space-y-1'>
      <div className='flex items-baseline justify-between gap-2 text-xs'>
        <span className='font-semibold tabular-nums'>
          {formatNumber(Math.max(stock, 0))}
        </span>
        <span
          className={cn(
            'rounded-full px-2 py-0.5 font-semibold',
            level === 'out' && 'bg-red-50 text-red-700',
            level === 'low' && 'bg-brand-orange/10 text-[#b85d0c]',
            level === 'ok' && 'bg-brand-teal/10 text-brand-teal'
          )}
        >
          {level === 'out' ? 'Sold out' : level === 'low' ? 'Low' : 'In stock'}
        </span>
      </div>
      <div className='h-1.5 rounded-full bg-muted' aria-hidden='true'>
        <div
          className={cn(
            'h-full rounded-full',
            level === 'out' && 'bg-red-500',
            level === 'low' && 'bg-brand-orange',
            level === 'ok' && 'bg-brand-teal'
          )}
          style={{
            width: `${Math.min(Math.max(stock, 0) / FULL_AT, 1) * 100}%`,
          }}
        />
      </div>
    </div>
  );
};

export default StockLevel;
