import { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { requireAdmin } from '@/lib/auth/guards';
import { formatCurrency } from '@/lib/utils';
import { getBestSellersAdmin } from '@/features/best-sellers/queries';
import { RAIL_SOURCE_LABELS, railIsShown } from '@/features/best-sellers/rail';
import { BEST_SELLERS_MIN } from '@/features/best-sellers/constants';
import BestSellersSettingsForm from '@/features/best-sellers/components/admin/best-sellers-settings-form';
import BestSellerPicks from '@/features/best-sellers/components/admin/best-seller-picks';

export const metadata: Metadata = {
  title: 'Best sellers rail',
};

// The home page's "The best sellers" hanging rail: settings, hand-picked
// products and what the rail shows right now
const AdminBestSellersPage = async () => {
  await requireAdmin();

  const { settings, picks, preview, products } = await getBestSellersAdmin();
  const shown = settings.isActive && railIsShown(preview.length);

  return (
    <div className='space-y-8'>
      <div>
        <h1 className='h2-bold'>Best sellers rail</h1>
        <p className='text-sm text-muted-foreground'>
          The garments hanging on a rod on the home page, after Collections. Pin
          products to put them first, and let the rest fill automatically.
        </p>
      </div>

      <BestSellersSettingsForm settings={settings} />

      <Card>
        <CardHeader>
          <CardTitle>Hand-picked products</CardTitle>
          <p className='text-sm text-muted-foreground'>
            Shown first, in this order. Sold out products are skipped until they
            are back in stock.
          </p>
        </CardHeader>
        <CardContent>
          <BestSellerPicks picks={picks} products={products} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>On the home page now</CardTitle>
          <p className='text-sm text-muted-foreground'>
            {!settings.isActive
              ? 'The section is switched off. With it on, the rail would show these:'
              : shown
                ? `${preview.length} garments, in this order.`
                : `Hidden: the rail needs at least ${BEST_SELLERS_MIN} products in stock. Pin more products or turn on automatic fill.`}
          </p>
        </CardHeader>
        <CardContent>
          {preview.length > 0 && (
            <ol className='grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5'>
              {preview.map((product, index) => (
                <li key={product.id} className='space-y-2'>
                  <div className='relative aspect-[4/5] overflow-hidden rounded bg-muted'>
                    <Image
                      src={product.cutout ?? product.image}
                      alt={product.name}
                      fill
                      sizes='200px'
                      className={
                        product.cutout ? 'object-contain p-2' : 'object-cover'
                      }
                    />
                    <span className='absolute left-1 top-1 rounded bg-background/90 px-1.5 text-xs font-medium'>
                      {index + 1}
                    </span>
                  </div>
                  <div className='space-y-1'>
                    <Link
                      href={`/admin/products/${product.id}`}
                      className='line-clamp-1 text-sm font-medium hover:underline'
                    >
                      {product.name}
                    </Link>
                    <p className='text-xs text-muted-foreground'>
                      {formatCurrency(product.price)} · {product.unitsSold} sold
                      in {settings.salesDays} days
                    </p>
                    <div className='flex flex-wrap gap-1'>
                      <Badge
                        variant={
                          product.source === 'picked' ? 'default' : 'secondary'
                        }
                      >
                        {RAIL_SOURCE_LABELS[product.source]}
                      </Badge>
                      {!product.cutout && (
                        <Badge variant='outline'>No hanger photo</Badge>
                      )}
                    </div>
                  </div>
                </li>
              ))}
            </ol>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default AdminBestSellersPage;
