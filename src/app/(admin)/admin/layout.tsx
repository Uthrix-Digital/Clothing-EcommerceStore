import type { Metadata } from 'next';
import { noIndex } from '@/lib/metadata';
import { Suspense } from 'react';
import Link from 'next/link';
import { StoreIcon } from 'lucide-react';
import { requireAdmin } from '@/lib/auth/guards';
import AdminBrand from '@/components/admin/admin-brand';
import AdminNav from '@/components/admin/admin-nav';
import AdminMobileNav from '@/components/admin/admin-mobile-nav';
import AdminSearch from '@/components/admin/admin-search';
import AdminUserMenu from '@/components/admin/admin-user-menu';
import AdminCounters from '@/components/admin/admin-counters';

// Never index the admin.
export const metadata: Metadata = { robots: noIndex };

// The admin shell shares nothing with the storefront besides the root layout
// (fonts, Toaster): no store header, footer, bag or store search.
export default async function AdminLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // Backstop only: layouts don't re-run on client navigation, so every admin
  // page and action still calls requireAdmin() itself.
  await requireAdmin();

  return (
    <div className='flex min-h-screen bg-muted/40'>
      <aside className='sticky top-0 hidden h-screen w-60 shrink-0 flex-col gap-6 border-r bg-background py-5 lg:flex'>
        <AdminBrand />
        <div className='px-3'>
          <AdminNav />
        </div>
        <Link
          href='/'
          className='mx-3 mt-auto flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground hover:bg-muted hover:text-foreground'
        >
          <StoreIcon className='size-4' aria-hidden='true' />
          View store
        </Link>
      </aside>

      <div className='flex min-w-0 flex-1 flex-col'>
        <header className='sticky top-0 z-30 flex h-16 items-center gap-3 border-b bg-background px-4 md:px-8'>
          <AdminMobileNav brand={<AdminBrand />} />
          <Suspense>
            <AdminSearch />
          </Suspense>
          <div className='ml-auto flex items-center gap-3'>
            <Suspense>
              <AdminCounters />
            </Suspense>
            <AdminUserMenu />
          </div>
        </header>
        <main className='flex-1 space-y-4 p-4 md:p-8'>{children}</main>
      </div>
    </div>
  );
}
