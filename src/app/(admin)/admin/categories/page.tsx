import { Metadata } from 'next';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import DeleteDialog from '@/components/shared/delete-dialog';
import { requireAdmin } from '@/lib/auth/guards';
import { getAllCategoriesForAdmin } from '@/features/categories/queries';
import { deleteCategory } from '@/features/categories/actions';
import CategoryIcon from '@/features/categories/components/category-icon';
import CategoryActiveToggle from '@/features/categories/components/admin/category-active-toggle';

export const metadata: Metadata = {
  title: 'Categories',
};

const AdminCategoriesPage = async () => {
  await requireAdmin();

  const categories = await getAllCategoriesForAdmin();

  return (
    <div className='space-y-4'>
      <div className='flex-between gap-4'>
        <div>
          <h1 className='h2-bold'>Categories</h1>
          <p className='text-sm text-muted-foreground'>
            The store lists shown categories that have products, by position.
            Their icons appear in the home page&apos;s &quot;Shop by
            category&quot;. Open a category to manage its subcategories.
          </p>
        </div>
        <Button
          render={<Link href='/admin/categories/create' />}
          nativeButton={false}
        >
          Add category
        </Button>
      </div>

      {categories.length > 0 && (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className='w-[120px]'>ICON</TableHead>
              <TableHead>NAME</TableHead>
              <TableHead>SLUG</TableHead>
              <TableHead>PRODUCTS</TableHead>
              <TableHead>POSITION</TableHead>
              <TableHead>STATUS</TableHead>
              <TableHead className='w-[200px]'>ACTIONS</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {categories.map((category, i) => (
              <TableRow key={category.id}>
                <TableCell>
                  <CategoryIcon
                    icon={category.icon}
                    name={category.name}
                    index={i}
                    sizes='72px'
                    className='w-[72px]'
                  />
                </TableCell>
                <TableCell>
                  <div className='font-medium'>{category.name}</div>
                  {category.subcategories.length > 0 && (
                    <div className='mt-1 max-w-xs text-xs text-muted-foreground'>
                      {category.subcategories
                        .map((sub) =>
                          sub.isActive ? sub.name : `${sub.name} (hidden)`
                        )
                        .join(', ')}
                    </div>
                  )}
                </TableCell>
                <TableCell className='text-muted-foreground'>
                  {category.slug}
                </TableCell>
                <TableCell>
                  <Link
                    href={`/admin/products?category=${encodeURIComponent(category.slug)}`}
                    className='hover:underline'
                  >
                    {category._count.products}
                  </Link>
                </TableCell>
                <TableCell>{category.position}</TableCell>
                <TableCell>
                  {!category.isActive ? (
                    <Badge variant='secondary'>Hidden</Badge>
                  ) : category._count.products === 0 ? (
                    <Badge variant='outline'>No products</Badge>
                  ) : (
                    <Badge>Shown</Badge>
                  )}
                </TableCell>
                <TableCell>
                  <div className='flex gap-1'>
                    <Button
                      render={
                        <Link href={`/admin/categories/${category.id}`} />
                      }
                      nativeButton={false}
                      variant='outline'
                      size='sm'
                    >
                      Edit
                    </Button>
                    <CategoryActiveToggle
                      id={category.id}
                      isActive={category.isActive}
                    />
                    <DeleteDialog id={category.id} action={deleteCategory} />
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </div>
  );
};

export default AdminCategoriesPage;
