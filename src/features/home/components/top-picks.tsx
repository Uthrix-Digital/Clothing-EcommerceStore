'use client';

import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { Product } from '@/features/products/types';
import { Bag } from '@/features/bag/types';
import ProductGrid from '@/features/home/components/product-grid';
import SectionHeading from '@/features/home/components/section-heading';
import { cn } from '@/lib/utils';

type Tab = { label: string; products: Product[] };

// Tabbed product row on a soft teal band with a scalloped top edge
const TopPicks = ({ tabs, bag }: { tabs: Tab[]; bag?: Bag }) => {
  const t = useTranslations('home.topPicks');
  // Open the first tab that has products
  const [active, setActive] = useState(() =>
    Math.max(
      tabs.findIndex((tab) => tab.products.length > 0),
      0
    )
  );

  return (
    <section className='cloud-top mt-10 bg-brand-teal-soft md:mt-14'>
      <div className='wrapper flex flex-col gap-8 !pb-16 !pt-16 md:gap-10 md:!pb-20 md:!pt-20'>
        <SectionHeading
          align='left'
          title={t('title')}
          aside={
            <div
              role='tablist'
              aria-label={t('lists')}
              className='-mx-1 flex items-center gap-1 overflow-x-auto px-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden'
            >
              {tabs.map((tab, i) => (
                <button
                  key={tab.label}
                  type='button'
                  role='tab'
                  aria-selected={active === i}
                  onClick={() => setActive(i)}
                  className={cn(
                    'h-9 whitespace-nowrap rounded-full px-4 text-sm font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                    active === i
                      ? 'bg-brand-teal text-white'
                      : 'text-brand-navy hover:bg-white'
                  )}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          }
        />
        <ProductGrid products={tabs[active]?.products ?? []} bag={bag} />
      </div>
    </section>
  );
};

export default TopPicks;
