import Link from 'next/link';
import { AlertTriangleIcon, ReceiptIcon, ShoppingBagIcon } from 'lucide-react';
import { cn, formatNumber } from '@/lib/utils';
import { getAdminCounters } from '@/features/dashboard/queries';

// Live counters in the admin top bar: the work waiting right now, one click
// from any page. A counter with work waiting is highlighted.
const AdminCounters = async () => {
  const counters = await getAdminCounters();

  const chips = [
    {
      href: '/admin/orders?status=open',
      label: 'Open orders',
      count: counters.openOrders,
      icon: ShoppingBagIcon,
      // Open orders are normal work, not an alert
      alert: false,
    },
    {
      href: '/admin/orders?status=awaiting-transfer',
      label: 'Transfers to check',
      count: counters.awaitingTransfer,
      icon: ReceiptIcon,
      alert: counters.awaitingTransfer > 0,
    },
    {
      href: '/admin/products?stock=low',
      label: 'Low stock',
      count: counters.lowStock,
      icon: AlertTriangleIcon,
      alert: counters.lowStock > 0,
    },
  ];

  return (
    <nav
      aria-label='Work waiting'
      className='hidden items-center gap-2 md:flex'
    >
      {chips.map(({ href, label, count, icon: Icon, alert }) => (
        <Link
          key={href}
          href={href}
          title={label}
          className={cn(
            'flex items-center gap-2 rounded-full border bg-background px-3 py-1.5 text-sm transition-colors hover:border-brand-teal',
            alert && 'border-brand-orange/60 bg-brand-orange/5'
          )}
        >
          <Icon
            className={cn(
              'size-4',
              alert ? 'text-brand-orange' : 'text-muted-foreground'
            )}
            aria-hidden='true'
          />
          <span className='hidden text-muted-foreground xl:inline'>
            {label}
          </span>
          <span className='font-semibold tabular-nums'>
            {formatNumber(count)}
          </span>
          <span className='sr-only xl:hidden'>{label}</span>
        </Link>
      ))}
    </nav>
  );
};

export default AdminCounters;
