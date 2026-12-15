import { Button, buttonVariants } from '@/components/ui/button';
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from '@/components/ui/drawer';
import { getStoreCategories } from '@/features/categories/queries';
import { categoryPath } from '@/lib/sitemap';
import { MenuIcon, XIcon } from 'lucide-react';
import { Link } from '@/i18n/navigation';
import { getTranslations } from 'next-intl/server';
import { cn } from '@/lib/utils';

const CategoryDrawer = async ({
  trigger,
}: {
  trigger?: React.ReactElement;
}) => {
  const [categories, t] = await Promise.all([
    getStoreCategories(),
    getTranslations('common'),
  ]);

  return (
    <Drawer swipeDirection='left'>
      <DrawerTrigger
        render={
          trigger ?? (
            <Button variant='outline'>
              <MenuIcon />
            </Button>
          )
        }
      />
      <DrawerContent className='h-full w-full max-w-sm rounded-none rounded-r-[10px] [--drawer-inset:0px]'>
        {/* Same close button as the mobile menu sheet, so the drawer can be
            dismissed without picking a category */}
        <DrawerClose className='absolute right-4 top-4 rounded-sm opacity-70 ring-offset-background transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2'>
          <XIcon className='size-4' />
          <span className='sr-only'>{t('close')}</span>
        </DrawerClose>
        <DrawerHeader className='px-6 pt-10'>
          <DrawerTitle className='font-heading text-2xl'>
            {t('shopByCategory')}
          </DrawerTitle>
          <div className='space-y-1 mt-4'>
            {categories.map((x) => (
              <div key={x.id}>
                <DrawerClose
                  nativeButton={false}
                  render={
                    <Link
                      href={categoryPath(x.slug)}
                      className={cn(
                        buttonVariants({ variant: 'ghost' }),
                        'w-full justify-start'
                      )}
                    />
                  }
                >
                  {x.name} ({x.productCount})
                </DrawerClose>
                {x.subcategories.map((sub) => (
                  <DrawerClose
                    key={sub.id}
                    nativeButton={false}
                    render={
                      <Link
                        href={categoryPath(x.slug, sub.slug)}
                        className={cn(
                          buttonVariants({ variant: 'ghost', size: 'sm' }),
                          'w-full justify-start pl-8 font-normal text-muted-foreground'
                        )}
                      />
                    }
                  >
                    {sub.name} ({sub.productCount})
                  </DrawerClose>
                ))}
              </div>
            ))}
          </div>
        </DrawerHeader>
      </DrawerContent>
    </Drawer>
  );
};

export default CategoryDrawer;
