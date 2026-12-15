'use client';

import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { cn } from '@/lib/utils';

// "Description | Reviews (n)" panel from the product page design
const ProductTabs = ({
  description,
  reviewCount,
  reviews,
}: {
  description: React.ReactNode;
  reviewCount: number;
  reviews: React.ReactNode;
}) => {
  const t = useTranslations('product');
  const [tab, setTab] = useState<'description' | 'reviews'>('description');

  const tabs = [
    { id: 'description' as const, label: t('description') },
    { id: 'reviews' as const, label: t('reviewsCount', { count: reviewCount }) },
  ];

  return (
    <section
      id='reviews'
      className='flex scroll-mt-24 flex-col gap-8'
    >
      <div role='tablist' className='flex justify-center gap-8 border-b border-brand-line md:gap-12'>
        {tabs.map((item) => (
          <button
            key={item.id}
            role='tab'
            aria-selected={tab === item.id}
            onClick={() => setTab(item.id)}
            className={cn(
              '-mb-px border-b-2 pb-3 text-lg font-bold transition-colors md:text-xl',
              tab === item.id
                ? 'border-brand-teal text-brand-teal'
                : 'border-transparent text-brand-navy hover:text-brand-teal'
            )}
          >
            {item.label}
          </button>
        ))}
      </div>
      <div role='tabpanel'>
        {tab === 'description' ? (
          description
        ) : (
          reviews
        )}
      </div>
    </section>
  );
};

export default ProductTabs;
