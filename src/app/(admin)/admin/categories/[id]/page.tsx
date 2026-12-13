import { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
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
import {
  getCategoryById,
  getSubcategoriesForAdmin,
} from '@/features/categories/queries';
import { deleteSubcategory } from '@/features/categories/actions';
import CategoryForm from '@/features/categories/components/admin/category-form';
import SubcategoryActiveToggle from '@/features/categories/components/admin/subcategory-active-toggle';

export const metadata: Metadata = {
  title: 'Edit Category',
};

const EditCategoryPage = async (props: { params: Promise<{ id: string }> }) => {
  await requireAdmin();

  const { id } = await props.params;
  const category = await getCategoryById(id);
  if (!category) return notFound();

  const subcategories = await getSubcategoriesForAdmin(category.id);

  return (
    <div className='mx-auto max-w-5xl space-y-12'>
      <div className='space-y-8'>
        <h1 className='h2-bold'>Edit category</h1>
        <CategoryForm category={category} />
      </div>

      <section className='space-y-4' aria-labelledby='subcategories'>
        <div className='flex-between gap-4'>
          <div>
            <h2 id='subcategories' className='h3-bold'>
              Subcategories
            </h2>
            <p className='text-sm text-muted-foreground'>
              Shown under {category.name} in the shop&apos;s sidebar when they
              have products. Pick a product&apos;s subcategory on its product
              form.
            </p>
          </div>
          <Button
            render={
              <Link
                href={`/admin/categories/${category.id}/subcategories/create`}
              />
            }
            nativeButton={false}
          >
            Add subcategory
          </Button>
        </div>

        {subcategories.length === 0 ? (
          <p className='rounded-lg border border-dashed p-6 text-center text-sm text-muted-foreground'>
            No subcategories yet.
          </p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>NAME</TableHead>
                <TableHead>SLUG</TableHead>
                <TableHead>PRODUCTS</TableHead>
                <TableHead>POSITION</TableHead>
                <TableHead>STATUS</TableHead>
                <TableHead className='w-[200px]'>ACTIONS</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {subcategories.map((sub) => (
                <TableRow key={sub.id}>
                  <TableCell className='font-medium'>{sub.name}</TableCell>
                  <TableCell className='text-muted-foreground'>
                    {sub.slug}
                  </TableCell>
                  <TableCell>{sub._count.products}</TableCell>
                  <TableCell>{sub.position}</TableCell>
                  <TableCell>
                    {!sub.isActive ? (
                      <Badge variant='secondary'>Hidden</Badge>
                    ) : sub._count.products === 0 ? (
                      <Badge variant='outline'>No products</Badge>
                    ) : (
                      <Badge>Shown</Badge>
                    )}
                  </TableCell>
                  <TableCell>
                    <div className='flex gap-1'>
                      <Button
                        render={
                          <Link
                            href={`/admin/categories/${category.id}/subcategories/${sub.id}`}
                          />
                        }
                        nativeButton={false}
                        variant='outline'
                        size='sm'
                      >
                        Edit
                      </Button>
                      <SubcategoryActiveToggle
                        id={sub.id}
                        isActive={sub.isActive}
                      />
                      <DeleteDialog id={sub.id} action={deleteSubcategory} />
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </section>
    </div>
  );
};

export default EditCategoryPage;
