import { useTranslations } from 'next-intl';
import Image from 'next/image';
import { Link } from '@/i18n/navigation';
import { ArrowRightIcon, CalendarDays, UserRound } from 'lucide-react';
import { siteConfig } from '@/config/site';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import SectionHeading from '@/features/home/components/section-heading';
import { formatPostDate } from '@/features/blog/content';
import { BlogPostSummary } from '@/features/blog/types';
import { LOCALE_TAGS } from '@/i18n/locales';

// Home page: the newest blog posts as cards. Hidden when none are published.
const LatestArticles = ({ posts }: { posts: BlogPostSummary[] }) => {
  const t = useTranslations('blog');
  if (posts.length === 0) return null;

  return (
    <section className='wrapper flex flex-col gap-8 pb-16! pt-12! md:gap-8 md:pb-4!'>
      <SectionHeading
        title={t('latestTitle')}
        subtitle={t('latestSubtitle', { name: siteConfig.name.toUpperCase() })}
      />
      {/* Phones show the two newest, so the page doesn't end in a long stack */}
      <div className='grid gap-5 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6 max-sm:[&>*:nth-child(n+3)]:hidden'>
        {posts.map((post) => (
          <ArticleCard key={post.slug} post={post} />
        ))}
      </div>
    </section>
  );
};

const ArticleCard = ({ post }: { post: BlogPostSummary }) => {
  const t = useTranslations('blog');
  const href = `/blog/${post.slug}`;

  return (
    <Card className='group gap-4 border border-brand-line bg-white p-3 pb-5 shadow-none ring-0 transition-shadow hover:shadow-card'>
      <div className='relative'>
        <Link
          href={href}
          prefetch={false}
          tabIndex={-1}
          aria-hidden='true'
          className='relative block aspect-[594/320] overflow-hidden rounded-xl bg-muted'
        >
          <Image
            src={post.image}
            alt={post.title}
            fill
            sizes='(min-width: 1024px) 300px, (min-width: 640px) 50vw, 100vw'
            className='object-cover transition-transform duration-500 group-hover:scale-105'
          />
        </Link>
        <span className='pointer-events-none absolute left-3 top-3 rounded-md bg-brand-teal px-2.5 py-1 text-xs font-bold text-white'>
          {post.category}
        </span>
      </div>
      <CardContent className='flex flex-1 flex-col gap-3 px-1.5'>
        <div className='flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-semibold text-brand-gray'>
          <time dateTime={post.date} className='flex items-center gap-1.5'>
            <CalendarDays
              className='size-4 text-brand-teal'
              aria-hidden='true'
            />
            {formatPostDate(post.date, post.lang)}
          </time>
          <span className='flex items-center gap-1.5'>
            <UserRound className='size-4 text-brand-teal' aria-hidden='true' />
            {t('by', { name: siteConfig.name })}
          </span>
        </div>
        <h3
          lang={LOCALE_TAGS[post.lang]}
          className='line-clamp-2 text-lg font-bold leading-snug text-brand-navy transition-colors group-hover:text-brand-teal'
        >
          <Link href={href} prefetch={false}>
            {post.title}
          </Link>
        </h3>
      </CardContent>
      <CardFooter className='px-1.5'>
        <Link
          href={href}
          prefetch={false}
          className='inline-flex items-center gap-1.5 text-sm font-bold text-brand-navy transition-colors hover:text-brand-teal'
        >
          {t('readMore')}
          <ArrowRightIcon className='size-4' aria-hidden='true' />
          <span className='sr-only'>: {post.title}</span>
        </Link>
      </CardFooter>
    </Card>
  );
};

export default LatestArticles;
