import { LOCALE_TAGS, localePath } from '@/i18n/locales';
import { getLocale, getTranslations } from 'next-intl/server';
import Image from 'next/image';
import { Link } from '@/i18n/navigation';
import { CheckIcon, Search as SearchIcon } from 'lucide-react';
import SidebarCard from '@/features/products/components/shop/sidebar-card';
import { getBlogSidebar } from '@/features/blog/queries';
import { cn } from '@/lib/utils';

// Server component: its data comes from the cached blog reads
const BlogSidebar = async ({
  q,
  category,
  tag,
}: {
  q?: string;
  category?: string;
  tag?: string;
}) => {
  const [{ recent, categories, tags }, t, locale] = await Promise.all([
    getBlogSidebar(),
    getTranslations('blog'),
    getLocale(),
  ]);

  return (
    <aside className='flex w-full shrink-0 flex-col gap-8 lg:w-[245px] lg:gap-6'>
      {/* Search */}
      <form action={localePath(locale, '/blog')} method='GET'>
        <div className='relative flex h-11 items-center border border-brand-line bg-white transition-colors focus-within:border-brand-teal'>
          <input
            name='q'
            defaultValue={q}
            placeholder={t('search')}
            aria-label={t('searchBlog')}
            className='h-full w-full rounded-full bg-transparent pl-5 pr-12 text-base font-medium text-brand-navy placeholder:text-brand-gray focus:outline-none md:text-sm'
          />
          <button
            type='submit'
            aria-label={t('search')}
            className='absolute right-1 top-1/2 flex size-9 -translate-y-1/2 items-center justify-center rounded-full bg-brand-teal text-white transition-colors hover:bg-brand-teal-deep'
          >
            <SearchIcon className='size-3.5' strokeWidth={2.5} />
          </button>
        </div>
      </form>

      {categories.length > 0 && (
        <SidebarCard title={t('categories')}>
          <ul className='flex flex-col gap-3.5'>
            {categories.map((c) => {
              const active = category === c;
              return (
                <li key={c}>
                  <Link
                    href={
                      active
                        ? '/blog'
                        : `/blog?category=${encodeURIComponent(c)}`
                    }
                    aria-current={active ? 'page' : undefined}
                    className={cn(
                      'group flex items-center gap-2.5 text-[15px] font-semibold transition-colors hover:opacity-70',
                      active ? 'text-brand-teal' : 'text-brand-body'
                    )}
                  >
                    <span
                      aria-hidden='true'
                      className={cn(
                        'flex size-[18px] shrink-0 items-center justify-center border transition-colors',
                        active
                          ? 'border-brand-teal bg-brand-teal text-white'
                          : 'border-brand-line bg-white group-hover:border-brand-teal'
                      )}
                    >
                      {active && (
                        <CheckIcon className='size-3' strokeWidth={3} />
                      )}
                    </span>
                    {c}
                  </Link>
                </li>
              );
            })}
          </ul>
        </SidebarCard>
      )}

      {recent.length > 0 && (
        <SidebarCard title={t('recent')}>
          <ul className='flex flex-col gap-4'>
            {recent.map((p) => (
              <li key={p.slug}>
                <Link
                  href={`/blog/${p.slug}`}
                  className='group flex items-center gap-3'
                >
                  <div className='relative size-[66px] shrink-0 overflow-hidden rounded-xl bg-muted'>
                    <Image
                      src={p.image}
                      alt=''
                      fill
                      sizes='66px'
                      className='object-cover'
                    />
                  </div>
                  <span
                    lang={LOCALE_TAGS[p.lang]}
                    className='line-clamp-3 text-[15px] font-bold leading-snug text-brand-navy transition-colors group-hover:underline'
                  >
                    {p.title}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </SidebarCard>
      )}

      {tags.length > 0 && (
        <SidebarCard title={t('tags')}>
          <ul className='flex flex-wrap gap-2'>
            {tags.map((t) => {
              const active = tag === t;
              return (
                <li key={t}>
                  <Link
                    href={
                      active ? '/blog' : `/blog?tag=${encodeURIComponent(t)}`
                    }
                    className={cn(
                      'block border px-3.5 py-1.5 text-xs font-semibold transition-colors',
                      active
                        ? 'border-brand-teal bg-brand-teal text-white'
                        : 'border-brand-line text-brand-body hover:border-brand-teal hover:opacity-70'
                    )}
                  >
                    {t}
                  </Link>
                </li>
              );
            })}
          </ul>
        </SidebarCard>
      )}

      {/* Promo banner */}
      <div className='flex min-h-[320px] flex-col justify-end gap-3 bg-brand-ink p-6 text-white'>
        <p className='font-display text-2xl font-black uppercase leading-[0.95] [font-stretch:125%]'>
          {t('promoTitle')}
        </p>
        <p className='text-sm text-white/75'>{t('promoText')}</p>
        <Link
          href='/search'
          className='mt-3 inline-flex h-10 w-fit items-center bg-white px-5 text-xs uppercase tracking-[0.1em] text-brand-ink transition-colors hover:bg-[#D9D9D7]'
        >
          {t('shopNow')}
        </Link>
      </div>
    </aside>
  );
};

export default BlogSidebar;
