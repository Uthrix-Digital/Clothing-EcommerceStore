import Image from 'next/image';
import { Link } from '@/i18n/navigation';
import { CheckIcon, Search as SearchIcon } from 'lucide-react';
import SidebarCard from '@/features/products/components/shop/sidebar-card';
import PillButton from '@/features/home/components/pill-button';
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
  const { recent, categories, tags } = await getBlogSidebar();

  return (
    <aside className='flex w-full shrink-0 flex-col gap-8 lg:w-[245px] lg:gap-6'>
      {/* Search */}
      <form action='/blog' method='GET'>
        <div className='relative flex h-11 items-center rounded-full border border-brand-line bg-white transition-colors focus-within:border-brand-teal'>
          <input
            name='q'
            defaultValue={q}
            placeholder='Search'
            aria-label='Search the blog'
            className='h-full w-full rounded-full bg-transparent pl-5 pr-12 text-base font-medium text-brand-navy placeholder:text-brand-gray focus:outline-none md:text-sm'
          />
          <button
            type='submit'
            aria-label='Search'
            className='absolute right-1 top-1/2 flex size-9 -translate-y-1/2 items-center justify-center rounded-full bg-brand-teal text-white transition-colors hover:bg-brand-teal-deep'
          >
            <SearchIcon className='size-3.5' strokeWidth={2.5} />
          </button>
        </div>
      </form>

      {categories.length > 0 && (
        <SidebarCard title='Categories'>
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
                      'group flex items-center gap-2.5 text-[15px] font-semibold transition-colors hover:text-brand-teal',
                      active ? 'text-brand-teal' : 'text-brand-body'
                    )}
                  >
                    <span
                      aria-hidden='true'
                      className={cn(
                        'flex size-[18px] shrink-0 items-center justify-center rounded-[5px] border transition-colors',
                        active
                          ? 'border-brand-teal bg-brand-teal text-white'
                          : 'border-brand-line bg-white group-hover:border-brand-teal'
                      )}
                    >
                      {active && <CheckIcon className='size-3' strokeWidth={3} />}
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
        <SidebarCard title='Recent Posts'>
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
                  <span className='line-clamp-3 text-[15px] font-bold leading-snug text-brand-navy transition-colors group-hover:text-brand-teal'>
                    {p.title}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </SidebarCard>
      )}

      {tags.length > 0 && (
        <SidebarCard title='Popular Tag'>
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
                      'block rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors',
                      active
                        ? 'border-brand-teal bg-brand-teal text-white'
                        : 'border-brand-line text-brand-body hover:border-brand-teal hover:text-brand-teal'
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
      <div className='relative flex min-h-[420px] flex-col items-center overflow-hidden rounded-2xl bg-gradient-to-b from-[#f6a6c1] to-[#f9c6d6] px-5 pt-14 text-center'>
        <p className='text-2xl font-bold leading-tight text-brand-navy'>
          Dream Toys at Delightful Prices!
        </p>
        <p className='mt-3 text-sm font-medium text-brand-navy'>
          New arrivals every week for little explorers
        </p>
        <PillButton href='/search' className='mt-6 w-fit'>
          Shop now
        </PillButton>
        <Image
          src='/images/home/cat-stuffed.svg'
          alt=''
          width={172}
          height={130}
          className='mt-auto translate-y-4'
        />
      </div>
    </aside>
  );
};

export default BlogSidebar;
