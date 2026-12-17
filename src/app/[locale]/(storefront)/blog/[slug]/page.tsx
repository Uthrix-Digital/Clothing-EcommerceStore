import { getLocale, getTranslations } from 'next-intl/server';
import type { Metadata } from 'next';
import Image from 'next/image';
import { localeOpenGraph, pageAlternates } from '@/i18n/metadata';
import { Link } from '@/i18n/navigation';
import { notFound } from 'next/navigation';
import { ArrowLeft, CalendarDays } from 'lucide-react';
import PageBanner from '@/components/shared/page-banner';
import JsonLd from '@/components/shared/json-ld';
import { blogPostingJsonLd } from '@/lib/structured-data';
import BlogSidebar from '@/features/blog/components/blog-sidebar';
import { formatPostDate } from '@/features/blog/content';
import { sanitizeBlogContent } from '@/features/blog/service';
import { getPublishedPost } from '@/features/blog/queries';
import { LOCALE_TAGS, localePath } from '@/i18n/locales';

// The storefront layout reads cookies (session, bag), so this page renders per
// request; the post itself comes from the cross-request blog cache
// (features/blog/queries.ts), so a visit costs no database query.

export async function generateMetadata(props: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await props.params;
  const post = await getPublishedPost(slug);
  if (!post) {
    const t = await getTranslations('blog');
    return { title: t('postNotFound') };
  }

  const path = `/blog/${post.slug}`;
  return {
    title: post.title,
    description: post.excerpt,
    // A post with a Sinhala version has a page in each language, linked by
    // hreflang. One without has one canonical URL, the English, which the
    // Sinhala store shows too.
    alternates: await pageAlternates(path, { englishOnly: !post.hasSinhala }),
    openGraph: {
      ...(await localeOpenGraph()),
      type: 'article',
      url: localePath(post.lang, path),
      title: post.title,
      description: post.excerpt,
      publishedTime: post.date,
      modifiedTime: post.updatedAt,
      section: post.category,
      tags: post.tags,
      images: [{ url: post.image, alt: post.title }],
    },
  };
}

const BlogPostPage = async (props: { params: Promise<{ slug: string }> }) => {
  const { slug } = await props.params;
  const post = await getPublishedPost(slug);
  if (!post) notFound();
  const [t, locale] = await Promise.all([getTranslations(), getLocale()]);

  return (
    <>
      <JsonLd data={blogPostingJsonLd(post)} />
      {/* The post title is the page's h1 below */}
      <PageBanner
        as='p'
        title={t('blog.title')}
        crumbs={[
          { label: t('common.home'), href: '/' },
          { label: t('blog.crumb'), href: '/blog' },
          { label: post.title },
        ]}
      />
      <div className='wrapper flex flex-col-reverse gap-10 !pb-20 !pt-8 md:!pt-14 lg:flex-row lg:gap-8'>
        <div className='lg:w-[280px] lg:shrink-0'>
          <BlogSidebar />
        </div>

        {/* On the Sinhala store a post without a Sinhala version shows in
            English: lang tells screen readers and search engines */}
        <article
          lang={LOCALE_TAGS[post.lang]}
          className='flex min-w-0 flex-1 flex-col gap-6'
        >
          <Link
            href='/blog'
            className='flex w-fit items-center gap-1.5 text-sm font-semibold text-brand-teal hover:underline'
          >
            <ArrowLeft className='size-4' aria-hidden='true' />
            {t('blog.allPosts')}
          </Link>
          {post.lang !== locale && (
            <p
              lang={LOCALE_TAGS[locale]}
              className='w-fit rounded-xl bg-brand-teal-soft px-4 py-2.5 text-sm font-semibold text-brand-navy'
            >
              {t('blog.englishOnly')}
            </p>
          )}
          <h1 className='text-[28px] font-bold leading-tight tracking-tight text-brand-navy md:text-[38px]'>
            {post.title}
          </h1>
          <div className='flex flex-wrap items-center gap-3'>
            <time
              dateTime={post.date}
              className='flex items-center gap-1.5 text-xs font-semibold text-brand-gray'
            >
              <CalendarDays className='size-4 text-brand-teal' />
              {formatPostDate(post.date, post.lang)}
            </time>
            <Link
              href={`/blog?category=${encodeURIComponent(post.category)}`}
              className='rounded-md bg-brand-teal px-2.5 py-1 text-xs font-bold text-white transition-colors hover:bg-brand-teal-deep'
            >
              {post.category}
            </Link>
          </div>
          <div className='relative aspect-[594/320] overflow-hidden rounded-2xl bg-muted'>
            <Image
              src={post.image}
              alt={post.title}
              fill
              preload
              sizes='(min-width: 1024px) 760px, 100vw'
              className='object-cover'
            />
          </div>
          {/* Rich text, sanitized again here (rows edited in the DB too);
              older plain-text posts render as paragraphs */}
          <div
            dir='auto'
            className='rich-text rich-text-article max-w-[720px] text-base leading-[1.8] text-brand-body'
            dangerouslySetInnerHTML={{
              __html: sanitizeBlogContent(post.content),
            }}
          />
          {post.tags.length > 0 && (
            <ul className='flex flex-wrap gap-2 border-t border-brand-line pt-6'>
              {post.tags.map((t) => (
                <li key={t}>
                  <Link
                    href={`/blog?tag=${encodeURIComponent(t)}`}
                    className='block rounded-full border border-brand-line px-3.5 py-1.5 text-xs font-semibold text-brand-body transition-colors hover:border-brand-teal hover:text-brand-teal'
                  >
                    {t}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </article>
      </div>
    </>
  );
};

export default BlogPostPage;
