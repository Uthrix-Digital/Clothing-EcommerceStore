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
import { getAllAgeRangesForAdmin } from '@/features/age-ranges/queries';
import { deleteAgeRange } from '@/features/age-ranges/actions';
import { ageRangeName } from '@/features/age-ranges/format';
import AgeRangeBlob from '@/features/age-ranges/components/age-range-blob';
import AgeRangeActiveToggle from '@/features/age-ranges/components/admin/age-range-active-toggle';

export const metadata: Metadata = {
  title: 'Age ranges',
};

const AdminAgeRangesPage = async () => {
  await requireAdmin();

  const ageRanges = await getAllAgeRangesForAdmin();

  return (
    <div className='space-y-4'>
      <div className='flex-between gap-4'>
        <div>
          <h1 className='h2-bold'>Age ranges</h1>
          <p className='text-sm text-muted-foreground'>
            The home page&apos;s &quot;Shop by age&quot; and the shop&apos;s age
            filter list shown ranges that have products, by position. Tick a
            product&apos;s ages on its product form.
          </p>
        </div>
        <Button
          render={<Link href='/admin/age-ranges/create' />}
          nativeButton={false}
        >
          Add age range
        </Button>
      </div>

      {ageRanges.length > 0 && (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className='w-[100px]'>PHOTO</TableHead>
              <TableHead>AGES</TableHead>
              <TableHead>SLUG</TableHead>
              <TableHead>PRODUCTS</TableHead>
              <TableHead>POSITION</TableHead>
              <TableHead>STATUS</TableHead>
              <TableHead className='w-[200px]'>ACTIONS</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {ageRanges.map((range, i) => (
              <TableRow key={range.id}>
                <TableCell>
                  <AgeRangeBlob
                    id={range.id}
                    image={range.image}
                    label={range.label}
                    alt={ageRangeName(range)}
                    index={i}
                    className='w-[72px]'
                  />
                </TableCell>
                <TableCell className='font-medium'>
                  {ageRangeName(range)}
                </TableCell>
                <TableCell className='text-muted-foreground'>
                  {range.slug}
                </TableCell>
                <TableCell>{range._count.products}</TableCell>
                <TableCell>{range.position}</TableCell>
                <TableCell>
                  {!range.isActive ? (
                    <Badge variant='secondary'>Hidden</Badge>
                  ) : range._count.products === 0 ? (
                    <Badge variant='outline'>No products</Badge>
                  ) : (
                    <Badge>Shown</Badge>
                  )}
                </TableCell>
                <TableCell>
                  <div className='flex gap-1'>
                    <Button
                      render={<Link href={`/admin/age-ranges/${range.id}`} />}
                      nativeButton={false}
                      variant='outline'
                      size='sm'
                    >
                      Edit
                    </Button>
                    <AgeRangeActiveToggle
                      id={range.id}
                      isActive={range.isActive}
                    />
                    <DeleteDialog id={range.id} action={deleteAgeRange} />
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

export default AdminAgeRangesPage;
