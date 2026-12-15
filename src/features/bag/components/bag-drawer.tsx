'use client';

import { useTranslations } from 'next-intl';
import Image from 'next/image';
import { Link } from '@/i18n/navigation';
import { ShoppingBag, XIcon } from 'lucide-react';
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from '@/components/ui/drawer';
import {
  BagItemOptions,
  DeleteButton,
  QuantityStepper,
} from '@/features/bag/components/bag-table';
import { lineKey } from '@/features/bag/lines';
import { Bag } from '@/features/bag/types';
import { formatCurrency, round2 } from '@/lib/utils';
import {
  headerBadgeClass,
  headerIconClass,
} from '@/components/layout/header/styles';

// Header bag icon that opens the bag in a panel on the right, like the
// category drawer on the left. The full bag page stays one click away.
const BagDrawer = ({ bag }: { bag?: Bag }) => {
  const t = useTranslations('bag');
  const tCommon = useTranslations('common');
  const items = bag?.items ?? [];
  const count = items.reduce((sum, item) => sum + item.qty, 0);

  return (
    <Drawer swipeDirection='right'>
      <DrawerTrigger
        aria-label={t('bagCount', { count })}
        className={headerIconClass}
      >
        <ShoppingBag className='size-5' strokeWidth={1.9} />
        {count > 0 && (
          <span className={headerBadgeClass}>{count > 9 ? '9+' : count}</span>
        )}
      </DrawerTrigger>
      <DrawerContent className='h-full w-full max-w-sm rounded-none rounded-l-[10px] outline-none [--drawer-inset:0px]'>
        <DrawerHeader className='flex-row items-start justify-between gap-4 px-6 pb-4 pt-4 text-left'>
          <div className='grid gap-1.5'>
            <DrawerTitle className='font-heading text-2xl'>
              {t('yourBag')}
            </DrawerTitle>
            <DrawerDescription>
              {count === 0 ? t('empty') : tCommon('items', { count })}
            </DrawerDescription>
          </div>
          <DrawerClose className='inline-flex size-10 shrink-0 items-center justify-center rounded-full border-2 border-brand-line text-brand-ink transition-colors hover:bg-brand-teal/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-ring'>
            <XIcon className='size-5' />
            <span className='sr-only'>{t('closeBag')}</span>
          </DrawerClose>
        </DrawerHeader>

        {items.length === 0 ? (
          <div className='flex flex-1 flex-col items-center justify-center gap-4 px-6 text-center'>
            <ShoppingBag
              className='size-12 text-brand-gray'
              strokeWidth={1.25}
            />
            <p className='text-brand-gray'>
              {t('findSomething')}
            </p>
            <DrawerClose
              render={
                <Link
                  href='/search'
                  className='rounded-full bg-brand-teal px-6 py-2.5 font-bold text-white'
                />
              }
              nativeButton={false}
            >
              {t('startShopping')}
            </DrawerClose>
          </div>
        ) : (
          <ul className='flex-1 overflow-y-auto border-t border-brand-line px-6'>
            {items.map((item) => (
              <li
                key={lineKey(item)}
                className='flex gap-4 border-b border-brand-line py-4'
              >
                <DrawerClose
                  render={
                    <Link
                      href={`/product/${item.slug}`}
                      className='relative size-20 shrink-0 overflow-hidden rounded-[10px] border border-brand-line bg-white'
                    />
                  }
                  nativeButton={false}
                >
                  <Image
                    src={item.image}
                    alt={item.name}
                    fill
                    sizes='80px'
                    className='object-cover'
                  />
                </DrawerClose>
                <div className='flex min-w-0 flex-1 flex-col gap-2'>
                  <div className='flex items-start justify-between gap-2'>
                    <div className='min-w-0'>
                      <DrawerClose
                        render={
                          <Link
                            href={`/product/${item.slug}`}
                            className='line-clamp-2 font-semibold leading-tight text-brand-ink hover:text-brand-teal'
                          />
                        }
                        nativeButton={false}
                      >
                        {item.name}
                      </DrawerClose>
                      <BagItemOptions item={item} className='mt-1 text-xs' />
                    </div>
                    <div className='-mr-2 -mt-2 shrink-0'>
                      <DeleteButton item={item} icon='trash' />
                    </div>
                  </div>
                  <div className='flex items-center justify-between gap-2'>
                    <QuantityStepper item={item} />
                    <span className='font-price font-semibold text-brand-ink'>
                      {formatCurrency(round2(Number(item.price) * item.qty))}
                    </span>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}

        {bag && items.length > 0 && (
          <DrawerFooter className='gap-4 border-t border-brand-line px-6 pb-6 pt-4'>
            <div className='flex justify-between font-semibold text-brand-ink'>
              <span>{t('subtotal')}</span>
              <span className='font-price'>
                {formatCurrency(bag.itemsPrice)}
              </span>
            </div>
            <p className='-mt-2 text-sm text-brand-gray'>
              {t('shippingAtCheckout')}
            </p>
            <DrawerClose
              render={
                <Link
                  href='/bag'
                  className='flex h-12 items-center justify-center rounded-full bg-brand-teal font-bold text-white transition-colors hover:bg-brand-teal-deep'
                />
              }
              nativeButton={false}
            >
              {t('viewBag')}
            </DrawerClose>
          </DrawerFooter>
        )}
      </DrawerContent>
    </Drawer>
  );
};

export default BagDrawer;
