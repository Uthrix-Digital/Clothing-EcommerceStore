import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { X } from 'lucide-react';
import { Metadata } from 'next';
import PageBanner from '@/components/shared/page-banner';
import Pagination from '@/components/shared/pagination';
import BlogCard from '@/features/blog/components/blog-card';
import BlogSidebar from '@/features/blog/components/blog-sidebar';
import { getBlogPage } from '@/features/blog/queries';
import { pageAlternates } from '@/i18n/metadata';
import { siteConfig } from '@/config/site';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('blog');
  return {
    title: t('metaTitle'),
    description: t('metaDescription', { name: siteConfig.name }),
    alternates: await pageAlternates('/blog'),
  };
}

const BlogPage = async (props: {
  searchParams: Promise<{
    q?: string;
    category?: string;
    tag?: string;
    page?: string;
  }>;
}) => {
  const { q, category, tag, page = '1' } = await props.searchParams;
  const t = await getTranslations();

  // Only this page's posts, list fields only (no content)
  const {
    posts: pagePosts,
    total,
    totalPages,
    page: current,
  } = await getBlogPage({ q, category, tag }, Number(page) || 1);

  const filter = q
    ? t('blog.searchChip', { q })
    : category
      ? category
      : tag
        ? t('blog.tagChip', { tag })
        : null;

  return (
    <>
      <PageBanner
        title={t('blog.title')}
        crumbs={[
          { label: t('common.home'), href: '/' },
          { label: t('blog.crumb') },
        ]}
      />
      {/* Mobile order: posts, sidebar. Desktop: sidebar column on the left */}
      <div className='wrapper grid grid-cols-1 gap-8 !pb-20 !pt-8 md:!pt-14 lg:grid-cols-[280px_minmax(0,1fr)] lg:gap-x-8'>
        <div className='order-last lg:order-none'>
          <BlogSidebar q={q} category={category} tag={tag} />
        </div>

        <section className='flex min-w-0 flex-col gap-6'>
          {filter && (
            <div className='flex flex-wrap items-center gap-2'>
              <Link
                href='/blog'
                className='flex items-center gap-1 rounded-full bg-brand-teal-soft px-3 py-1.5 text-sm font-semibold text-brand-navy transition-colors hover:bg-brand-teal hover:text-white'
              >
                {filter}
                <X className='size-3.5' aria-label={t('blog.clearFilter')} />
              </Link>
              <span className='text-sm text-brand-gray'>
                {t('blog.posts', { count: total })}
              </span>
            </div>
          )}

          {pagePosts.length === 0 ? (
            <div className='flex flex-col items-center gap-4 rounded-2xl border border-dashed border-brand-line bg-muted/50 px-6 py-16 text-center'>
              <p className='text-2xl font-bold text-brand-navy'>
                {t('blog.noPosts')}
              </p>
              <Link href='/blog' className='btn-pill'>
                {t('blog.seeAll')}
              </Link>
            </div>
          ) : (
            pagePosts.map((post, i) => (
              <BlogCard key={post.slug} post={post} priority={i === 0} />
            ))
          )}

          {totalPages > 1 && (
            <div className='flex justify-center pt-4'>
              <Pagination page={current} totalPages={totalPages} />
            </div>
          )}
        </section>
      </div>
    </>
  );
};

export default BlogPage;
