import { missingSinhala } from '@/i18n/localized';
import { SinhalaMissingBadge } from '@/components/admin/sinhala-card';
import Link from 'next/link';
import Image from 'next/image';
import {
  AlertTriangleIcon,
  PackageIcon,
  PackageXIcon,
  ShirtIcon,
} from 'lucide-react';
import {
  getAllProducts,
  getProductStockSummary,
} from '@/features/products/queries';
import { deleteProduct } from '@/features/products/actions';
import { cn, formatCurrency, formatNumber } from '@/lib/utils';
import { LOW_STOCK_THRESHOLD } from '@/features/products/constants';
import { getProductSales } from '@/features/dashboard/queries';
import KpiCard from '@/features/dashboard/components/admin/kpi-card';
import StockLevel from '@/features/products/components/admin/stock-level';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import Pagination from '@/components/shared/pagination';
import DeleteDialog from '@/components/shared/delete-dialog';
import { requireAdmin } from '@/lib/auth/guards';

// Sales columns cover this many days
const SALES_DAYS = 30;

const STOCK_TABS = [
  { label: 'All', value: undefined },
  { label: 'Low stock', value: 'low' },
  { label: 'Sold out', value: 'out' },
] as const;

const AdminProductsPage = async (props: {
  searchParams: Promise<{
    page: string;
    query: string;
    category: string;
    stock: string;
  }>;
}) => {
  await requireAdmin();

  const searchParams = await props.searchParams;

  const page = Number(searchParams.page) || 1;
  const searchText = searchParams.query || '';
  const category = searchParams.category || '';
  const stock =
    searchParams.stock === 'low' || searchParams.stock === 'out'
      ? searchParams.stock
      : undefined;

  const since = new Date(Date.now() - SALES_DAYS * 24 * 60 * 60 * 1000);
  const [products, summary] = await Promise.all([
    getAllProducts({ query: searchText, page, category, stock }),
    getProductStockSummary(),
  ]);
  const sales = await getProductSales(
    products.data.map((product) => product.id),
    since
  );

  const stockHref = (value?: string) => {
    const params = new URLSearchParams();
    if (searchText) params.set('query', searchText);
    if (category) params.set('category', category);
    if (value) params.set('stock', value);
    const qs = params.toString();
    return qs ? `/admin/products?${qs}` : '/admin/products';
  };

  return (
    <div className='space-y-4'>
      <div className='flex-between'>
        <div className='flex items-center gap-3'>
          <h1 className='h2-bold'>Products</h1>
          {(searchText || category) && (
            <div>
              Filtered by <i>&quot;{searchText || category}&quot;</i>{' '}
              <Link href='/admin/products'>
                <Button variant='outline' size='sm'>
                  Remove Filter
                </Button>
              </Link>
            </div>
          )}
        </div>
        <Button
          render={<Link href='/admin/products/create' />}
          nativeButton={false}
          variant='default'
        >
          Create Product
        </Button>
      </div>

      <section
        aria-label='Product figures'
        className='grid gap-3 sm:grid-cols-2 xl:grid-cols-4'
      >
        <KpiCard
          title='Products'
          icon={<ShirtIcon className='size-4' />}
          value={formatNumber(summary.products)}
        />
        <KpiCard
          title='Units in stock'
          icon={<PackageIcon className='size-4' />}
          value={formatNumber(summary.unitsInStock)}
          hint='Across every product'
        />
        <KpiCard
          title='Low stock'
          icon={<AlertTriangleIcon className='size-4' />}
          value={formatNumber(summary.lowStock)}
          hint={`${LOW_STOCK_THRESHOLD} or fewer left`}
        />
        <KpiCard
          title='Sold out'
          icon={<PackageXIcon className='size-4' />}
          value={formatNumber(summary.outOfStock)}
          hint='Shoppers can’t order these'
        />
      </section>

      <nav aria-label='Filter by stock' className='flex flex-wrap gap-2'>
        {STOCK_TABS.map((tab) => {
          const active = tab.value === stock;
          return (
            <Link
              key={tab.label}
              href={stockHref(tab.value)}
              aria-current={active ? 'page' : undefined}
              className={cn(
                'rounded-full border px-3 py-1 text-sm font-medium transition-colors',
                active
                  ? 'border-brand-teal bg-brand-teal text-white'
                  : 'bg-background text-muted-foreground hover:text-foreground'
              )}
            >
              {tab.label}
            </Link>
          );
        })}
      </nav>

      <div className='overflow-x-auto rounded-lg border bg-background'>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>PRODUCT</TableHead>
              <TableHead className='text-right'>PRICE</TableHead>
              <TableHead>STOCK</TableHead>
              <TableHead className='text-right'>
                SOLD <span className='font-normal'>({SALES_DAYS} DAYS)</span>
              </TableHead>
              <TableHead className='text-right'>
                REVENUE <span className='font-normal'>({SALES_DAYS} DAYS)</span>
              </TableHead>
              <TableHead>RATING</TableHead>
              <TableHead className='w-[100px]'>ACTIONS</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {products.data.length === 0 && (
              <TableRow>
                <TableCell
                  colSpan={7}
                  className='py-10 text-center text-muted-foreground'
                >
                  No products found
                </TableCell>
              </TableRow>
            )}
            {products.data.map((product) => (
              <TableRow key={product.id}>
                <TableCell>
                  <div className='flex items-center gap-3'>
                    {product.images[0] ? (
                      <Image
                        src={product.images[0]}
                        alt=''
                        width={40}
                        height={40}
                        className='size-10 shrink-0 rounded-md border object-cover'
                      />
                    ) : (
                      <span className='size-10 shrink-0 rounded-md border bg-muted' />
                    )}
                    <div className='flex min-w-0 flex-col gap-1'>
                      <Link
                        href={`/admin/products/${product.id}`}
                        className='font-medium hover:underline'
                      >
                        {product.name}
                      </Link>
                      <span className='text-xs text-muted-foreground'>
                        {product.category.name}
                      </span>
                      <SinhalaMissingBadge
                        count={
                          missingSinhala({
                            name: [product.name, product.nameSi],
                            description: [
                              product.description,
                              product.descriptionSi,
                            ],
                          }).length
                        }
                      />
                    </div>
                  </div>
                </TableCell>
                <TableCell className='text-right'>
                  {formatCurrency(product.price)}
                </TableCell>
                <TableCell>
                  <StockLevel stock={product.stock} />
                </TableCell>
                <TableCell className='text-right tabular-nums'>
                  {formatNumber(sales.get(product.id)?.units ?? 0)}
                </TableCell>
                <TableCell className='text-right tabular-nums'>
                  {formatCurrency(sales.get(product.id)?.revenue ?? '0', {
                    cents: false,
                  })}
                </TableCell>
                <TableCell>{product.rating}</TableCell>
                <TableCell className='flex gap-1'>
                  <Button
                    render={<Link href={`/admin/products/${product.id}`} />}
                    nativeButton={false}
                    variant='outline'
                    size='sm'
                  >
                    Edit
                  </Button>
                  <DeleteDialog id={product.id} action={deleteProduct} />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      {products.totalPages > 1 && (
        <Pagination page={page} totalPages={products.totalPages} />
      )}
    </div>
  );
};

export default AdminProductsPage;
