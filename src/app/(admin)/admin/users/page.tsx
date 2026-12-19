import { Metadata } from 'next';
import { getAllUsers } from '@/features/users/queries';
import { deleteUser } from '@/features/users/actions';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { cn, formatCurrency, formatDateTime, formatNumber } from '@/lib/utils';
import {
  RepeatIcon,
  ShoppingBagIcon,
  UserPlusIcon,
  UsersIcon,
} from 'lucide-react';
import {
  getCustomerStats,
  getCustomerSummary,
} from '@/features/dashboard/queries';
import { formatPercent, ratio } from '@/features/dashboard/metrics';
import KpiCard from '@/features/dashboard/components/admin/kpi-card';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import Pagination from '@/components/shared/pagination';
import { Badge } from '@/components/ui/badge';
import DeleteDialog from '@/components/shared/delete-dialog';
import { requireAdmin } from '@/lib/auth/guards';

export const metadata: Metadata = {
  title: 'Admin Users',
};

// "New sign-ups" covers this many days
const NEW_DAYS = 30;

// Buying history in one word. Counts orders that weren't cancelled.
const segment = (orders: number) =>
  orders === 0
    ? { label: 'No orders', tone: 'bg-muted text-muted-foreground' }
    : orders === 1
      ? { label: 'New', tone: 'bg-brand-teal/10 text-brand-teal' }
      : { label: 'Returning', tone: 'bg-brand-orange/10 text-[#b85d0c]' };

const AdminUserPage = async (props: {
  searchParams: Promise<{
    page: string;
    query: string;
  }>;
}) => {
  await requireAdmin();

  const { page = '1', query: searchText } = await props.searchParams;

  const since = new Date(Date.now() - NEW_DAYS * 24 * 60 * 60 * 1000);
  const [users, summary] = await Promise.all([
    getAllUsers({ page: Number(page), query: searchText }),
    getCustomerSummary(since),
  ]);
  const stats = await getCustomerStats(users.data.map((user) => user.id));

  return (
    <div className='space-y-4'>
      <div className='flex items-center gap-3'>
        <h1 className='h2-bold'>Users</h1>
        {searchText && (
          <div>
            Filtered by <i>&quot;{searchText}&quot;</i>{' '}
            <Link href='/admin/users'>
              <Button variant='outline' size='sm'>
                Remove Filter
              </Button>
            </Link>
          </div>
        )}
      </div>
      <section
        aria-label='Customer figures'
        className='grid gap-3 sm:grid-cols-2 xl:grid-cols-4'
      >
        <KpiCard
          title='Accounts'
          icon={<UsersIcon className='size-4' />}
          value={formatNumber(summary.accounts)}
          hint='Entered orders without an account aren’t counted'
        />
        <KpiCard
          title='Have bought'
          icon={<ShoppingBagIcon className='size-4' />}
          value={formatNumber(summary.buyers)}
          hint={`${formatPercent(ratio(summary.buyers, summary.accounts))} of accounts`}
        />
        <KpiCard
          title='Repeat buyers'
          icon={<RepeatIcon className='size-4' />}
          value={formatNumber(summary.repeatBuyers)}
          hint={`${formatPercent(ratio(summary.repeatBuyers, summary.buyers))} of buyers came back`}
        />
        <KpiCard
          title='New sign-ups'
          icon={<UserPlusIcon className='size-4' />}
          value={formatNumber(summary.newAccounts)}
          hint={`Last ${NEW_DAYS} days`}
        />
      </section>

      <div className='overflow-x-auto rounded-lg border bg-background'>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>CUSTOMER</TableHead>
              <TableHead>SEGMENT</TableHead>
              <TableHead className='text-right'>ORDERS</TableHead>
              <TableHead className='text-right'>TOTAL SPENT</TableHead>
              <TableHead>LAST ORDER</TableHead>
              <TableHead>ROLE</TableHead>
              <TableHead>ACTIONS</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {users.data.length === 0 && (
              <TableRow>
                <TableCell
                  colSpan={7}
                  className='py-10 text-center text-muted-foreground'
                >
                  No users found
                </TableCell>
              </TableRow>
            )}
            {users.data.map((user) => {
              const userStats = stats.get(user.id);
              const orders = userStats?.orders ?? 0;
              const { label, tone } = segment(orders);
              return (
                <TableRow key={user.id}>
                  <TableCell>
                    <span className='block font-medium'>{user.name}</span>
                    <span className='block text-xs text-muted-foreground'>
                      {user.email}
                    </span>
                  </TableCell>
                  <TableCell>
                    <span
                      className={cn(
                        'inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold',
                        tone
                      )}
                    >
                      {label}
                    </span>
                  </TableCell>
                  <TableCell className='text-right tabular-nums'>
                    {formatNumber(orders)}
                  </TableCell>
                  <TableCell className='text-right tabular-nums'>
                    {formatCurrency(userStats?.spent ?? '0', { cents: false })}
                  </TableCell>
                  <TableCell>
                    {userStats?.lastOrderAt
                      ? formatDateTime(userStats.lastOrderAt).dateOnly
                      : '—'}
                  </TableCell>
                  <TableCell>
                    {user.role === 'user' ? (
                      <Badge variant='secondary'>User</Badge>
                    ) : (
                      <Badge variant='default'>Admin</Badge>
                    )}
                  </TableCell>
                  <TableCell>
                    <Button
                      render={<Link href={`/admin/users/${user.id}`} />}
                      nativeButton={false}
                      variant='outline'
                      size='sm'
                    >
                      Edit
                    </Button>
                    <DeleteDialog id={user.id} action={deleteUser} />
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
        {users.totalPages > 1 && (
          <Pagination page={Number(page) || 1} totalPages={users?.totalPages} />
        )}
      </div>
    </div>
  );
};

export default AdminUserPage;
