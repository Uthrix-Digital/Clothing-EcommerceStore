'use client';

import { useTranslations } from 'next-intl';
import Image from 'next/image';
import { Link } from '@/i18n/navigation';
import { usePathname } from 'next/navigation';
import { Heart, Trash2, XIcon } from 'lucide-react';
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
import AddToBag from '@/features/bag/components/add-to-bag';
import { Bag } from '@/features/bag/types';
import { useWatchlist } from '@/features/watchlist/components/watchlist-provider';
import { cn, formatCurrency } from '@/lib/utils';
import {
  headerBadgeClass,
  headerIconClass,
} from '@/components/layout/header/styles';

const footerButtonClass =
  'flex h-12 items-center justify-center rounded-full bg-brand-teal font-bold text-white transition-colors hover:bg-brand-teal-deep';

// Header heart: opens the saved products in a panel on the right, like the
// bag drawer, with the full /watchlist page one click away.
const WatchlistDrawer = ({ bag }: { bag?: Bag }) => {
  const t = useTranslations('watchlist');
  const tc = useTranslations('common');
  const pathname = usePathname();
  const watchlist = useWatchlist();
  if (!watchlist) return null;

  const { count, items, signedIn } = watchlist;

  return (
    <Drawer swipeDirection='right'>
      <DrawerTrigger
        aria-label={t('trigger', { count })}
        className={headerIconClass}
      >
        <Heart className='size-5' strokeWidth={1.9} />
        {count > 0 && (
          <span className={headerBadgeClass}>{count > 9 ? '9+' : count}</span>
        )}
      </DrawerTrigger>
      <DrawerContent className='h-full w-full max-w-sm rounded-none rounded-l-[10px] outline-none [--drawer-inset:0px]'>
        <DrawerHeader className='flex-row items-start justify-between gap-4 px-6 pb-4 pt-4 text-left'>
          <div className='grid gap-1.5'>
            <DrawerTitle className='font-heading text-2xl'>
              {t('title')}
            </DrawerTitle>
            <DrawerDescription>
              {!signedIn
                ? t('signInHint')
                : count === 0
                  ? t('empty')
                  : tc('items', { count })}
            </DrawerDescription>
          </div>
          <DrawerClose className='inline-flex size-10 shrink-0 items-center justify-center rounded-full border-2 border-brand-line text-brand-ink transition-colors hover:bg-brand-teal/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-ring'>
            <XIcon className='size-5' />
            <span className='sr-only'>{t('close')}</span>
          </DrawerClose>
        </DrawerHeader>

        {items.length === 0 ? (
          <div className='flex flex-1 flex-col items-center justify-center gap-4 px-6 text-center'>
            <Heart className='size-12 text-brand-gray' strokeWidth={1.25} />
            <p className='text-brand-gray'>
              {t('emptyHint')}
            </p>
            {!signedIn ? (
              <DrawerClose
                render={
                  <Link
                    href={`/sign-in?callbackUrl=${encodeURIComponent(pathname)}`}
                    className='rounded-full bg-brand-teal px-6 py-2.5 font-bold text-white'
                  />
                }
                nativeButton={false}
              >
                {t('signIn')}
              </DrawerClose>
            ) : (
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
            )}
          </div>
        ) : (
          <ul className='flex-1 overflow-y-auto border-t border-brand-line px-6'>
            {items.map((item) => {
              const inStock = item.stock > 0;
              return (
                <li
                  key={item.id}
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
                      <button
                        type='button'
                        onClick={() => watchlist.toggle(item.id)}
                        aria-label={t('removeItem', { name: item.name })}
                        className='-mr-2 -mt-2 flex size-9 shrink-0 items-center justify-center rounded-full text-brand-ink transition-colors hover:bg-brand-red/10 hover:text-brand-red'
                      >
                        <Trash2 className='size-5' strokeWidth={1.5} />
                      </button>
                    </div>
                    <div className='flex items-center justify-between gap-2'>
                      <span
                        className={cn(
                          'font-price font-semibold',
                          inStock ? 'text-brand-ink' : 'text-brand-gray'
                        )}
                      >
                        {formatCurrency(item.price)}
                      </span>
                      {!inStock && (
                        <span className='text-sm font-semibold text-brand-red'>
                          {t('soldOut')}
                        </span>
                      )}
                    </div>
                    {inStock && item.needsOptions && (
                      // Size or colour to pick first: go to the product
                      <DrawerClose
                        render={
                          <Link
                            href={`/product/${item.slug}`}
                            className='inline-flex h-10 w-full items-center justify-center gap-2 rounded-full bg-brand-teal px-4 text-sm font-bold text-white transition-colors hover:bg-brand-teal-deep'
                          />
                        }
                        nativeButton={false}
                      >
                        {t('selectOptions')}
                      </DrawerClose>
                    )}
                    {inStock && !item.needsOptions && (
                      <AddToBag
                        bag={bag}
                        item={{
                          productId: item.id,
                          name: item.name,
                          slug: item.slug,
                          price: item.price,
                          qty: 1,
                          image: item.image,
                        }}
                      />
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}

        {signedIn && (
          <DrawerFooter className='border-t border-brand-line px-6 pb-6 pt-4'>
            <DrawerClose
              render={<Link href='/watchlist' className={footerButtonClass} />}
              nativeButton={false}
            >
              {t('viewAll')}
            </DrawerClose>
          </DrawerFooter>
        )}
      </DrawerContent>
    </Drawer>
  );
};

export default WatchlistDrawer;
