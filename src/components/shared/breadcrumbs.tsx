import { getLocale, getTranslations } from 'next-intl/server';
import { Link, getPathname } from '@/i18n/navigation';
import { Fragment } from 'react';
import { ChevronRightIcon } from 'lucide-react';
import JsonLd from '@/components/shared/json-ld';
import { breadcrumbJsonLd } from '@/lib/structured-data';
import { cn } from '@/lib/utils';

export type Crumb = { label: string; href?: string };

// "Home > Products" trail; the last crumb is the current page. Also
// published as a schema.org BreadcrumbList for search results. On its own it
// sits in the page width; PageBanner passes `className` to place it inline.
const Breadcrumbs = async ({
  items,
  className,
}: {
  items: Crumb[];
  className?: string;
}) => {
  const [locale, t] = await Promise.all([
    getLocale(),
    getTranslations('common'),
  ]);
  // Structured data needs the URLs as they are in this language
  const localized = items.map((item) => ({
    ...item,
    href: item.href && getPathname({ href: item.href, locale }),
  }));

  return (
    <nav
      aria-label={t('breadcrumb')}
      className={cn('wrapper !py-3', className)}
    >
      <JsonLd data={breadcrumbJsonLd(localized)} />
      <ol className='flex flex-wrap items-center gap-x-1.5 gap-y-1 text-sm font-semibold leading-snug'>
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
                    className='text-brand-navy transition-colors hover:text-brand-teal'
                  >
                    {item.label}
                  </Link>
                )}
              </li>
              {!isLast && (
                <li aria-hidden className='text-brand-gray'>
                  <ChevronRightIcon className='size-3.5' />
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
