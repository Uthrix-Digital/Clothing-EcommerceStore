import Link from 'next/link';
import { Fragment } from 'react';
import JsonLd from '@/components/shared/json-ld';
import { breadcrumbJsonLd } from '@/lib/structured-data';
import { cn } from '@/lib/utils';

export type Crumb = { label: string; href?: string };

// "Home > Products" trail; the last crumb is the current page. Also
// published as a schema.org BreadcrumbList for search results. On its own it
// sits in the page width; PageBanner passes `className` to place it inline.
const Breadcrumbs = ({
  items,
  className,
}: {
  items: Crumb[];
  className?: string;
}) => {
  return (
    <nav aria-label='Breadcrumb' className={cn('wrapper !py-3', className)}>
      <JsonLd data={breadcrumbJsonLd(items)} />
      <ol className='flex flex-wrap items-center gap-x-1.5 gap-y-1 text-sm tracking-[0.04em] leading-snug'>
        {items.map((item, i) => {
          const isLast = i === items.length - 1;
          return (
            <Fragment key={item.label + i}>
              <li className='min-w-0'>
                {isLast || !item.href ? (
                  <span
                    aria-current={isLast ? 'page' : undefined}
                    className={cn(
                      'line-clamp-1',
                      isLast ? 'text-brand-teal' : 'text-brand-navy'
                    )}
                  >
                    {item.label}
                  </span>
                ) : (
                  <Link
                    href={item.href}
                    className='text-brand-gray transition-colors hover:text-brand-ink'
                  >
                    {item.label}
                  </Link>
                )}
              </li>
              {!isLast && (
                <li aria-hidden className='text-brand-gray'>
                  /
                </li>
              )}
            </Fragment>
          );
        })}
      </ol>
    </nav>
  );
};

export default Breadcrumbs;
