'use client';

import { useState, useTransition } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowDown, ArrowUp, Loader2, Plus } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  addBestSellerPick,
  moveBestSellerPick,
  removeBestSellerPick,
  setBestSellerPickActive,
} from '@/features/best-sellers/actions';
import { BestSellerPickRow } from '@/features/best-sellers/types';

type Result = { success: boolean; message: string };

// The products an admin pins to the front of the rail: add, reorder, show
// or hide, remove
const BestSellerPicks = ({
  picks,
  products,
}: {
  picks: BestSellerPickRow[];
  products: { id: string; name: string; stock: number }[];
}) => {
  const { toast } = useToast();
  const [isPending, startTransition] = useTransition();
  const [chosen, setChosen] = useState<string | null>(null);

  const run = (action: () => Promise<Result>, after?: () => void) =>
    startTransition(async () => {
      const res = await action();
      toast({
        variant: res.success ? 'default' : 'destructive',
        description: res.message,
      });
      if (res.success) after?.();
    });

  return (
    <div className='space-y-4'>
      <div className='flex flex-col gap-2 sm:flex-row sm:items-center'>
        <Select
          value={chosen}
          onValueChange={(value) => setChosen(value as string | null)}
        >
          <SelectTrigger className='w-full sm:w-80'>
            <SelectValue placeholder='Choose a product to pin' />
          </SelectTrigger>
          <SelectContent>
            {products.map((product) => (
              <SelectItem key={product.id} value={product.id}>
                {product.name}
                {product.stock <= 0 ? ' (sold out)' : ''}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Button
          type='button'
          disabled={!chosen || isPending}
          onClick={() =>
            chosen &&
            run(
              () => addBestSellerPick(chosen),
              () => setChosen(null)
            )
          }
        >
          {isPending ? (
            <Loader2 className='size-4 animate-spin' />
          ) : (
            <Plus className='size-4' />
          )}
          Pin product
        </Button>
      </div>

      {picks.length === 0 ? (
        <p className='text-sm text-muted-foreground'>
          No hand-picked products yet. The rail fills itself with the best
          sellers while automatic fill is on.
        </p>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className='w-16'>#</TableHead>
              <TableHead className='w-20'>PHOTO</TableHead>
              <TableHead>PRODUCT</TableHead>
              <TableHead>STATUS</TableHead>
              <TableHead className='w-[260px]'>ACTIONS</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {picks.map((pick, index) => (
              <TableRow key={pick.id}>
                <TableCell>{index + 1}</TableCell>
                <TableCell>
                  {pick.product.image ? (
                    <div className='relative h-16 w-14 overflow-hidden rounded bg-muted'>
                      <Image
                        src={pick.product.image}
                        alt={pick.product.name}
                        fill
                        sizes='56px'
                        className={
                          pick.product.hasCutout
                            ? 'object-contain'
                            : 'object-cover'
                        }
                      />
                    </div>
                  ) : (
                    '—'
                  )}
                </TableCell>
                <TableCell>
                  <Link
                    href={`/admin/products/${pick.product.id}`}
                    className='font-medium hover:underline'
                  >
                    {pick.product.name}
                  </Link>
                  {!pick.product.hasCutout && (
                    <p className='text-xs text-muted-foreground'>
                      No hanger photo: shows as a framed card
                    </p>
                  )}
                </TableCell>
                <TableCell>
                  <div className='flex flex-wrap gap-1'>
                    {pick.isActive ? (
                      <Badge>Shown</Badge>
                    ) : (
                      <Badge variant='secondary'>Hidden</Badge>
                    )}
                    {pick.product.stock <= 0 && (
                      <Badge variant='destructive'>Sold out: not shown</Badge>
                    )}
                  </div>
                </TableCell>
                <TableCell>
                  <div className='flex flex-wrap gap-1'>
                    <Button
                      type='button'
                      size='icon-sm'
                      variant='outline'
                      aria-label={`Move ${pick.product.name} up`}
                      disabled={isPending || index === 0}
                      onClick={() => run(() => moveBestSellerPick(pick.id, -1))}
                    >
                      <ArrowUp className='size-4' />
                    </Button>
                    <Button
                      type='button'
                      size='icon-sm'
                      variant='outline'
                      aria-label={`Move ${pick.product.name} down`}
                      disabled={isPending || index === picks.length - 1}
                      onClick={() => run(() => moveBestSellerPick(pick.id, 1))}
                    >
                      <ArrowDown className='size-4' />
                    </Button>
                    <Button
                      type='button'
                      size='sm'
                      variant='outline'
                      disabled={isPending}
                      onClick={() =>
                        run(() =>
                          setBestSellerPickActive(pick.id, !pick.isActive)
                        )
                      }
                    >
                      {pick.isActive ? 'Hide' : 'Show'}
                    </Button>
                    <Button
                      type='button'
                      size='sm'
                      variant='outline'
                      disabled={isPending}
                      onClick={() => run(() => removeBestSellerPick(pick.id))}
                    >
                      Remove
                    </Button>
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

export default BestSellerPicks;
