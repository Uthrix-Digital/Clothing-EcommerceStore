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
    <section className='wrapper flex flex-col gap-8 !pb-0 !pt-20 md:gap-10 md:!pt-32'>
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
    <Card className='group gap-4 rounded-none bg-transparent p-0 pb-2 shadow-none ring-0'>
      <div className='relative'>
        <Link
          href={href}
          prefetch={false}
          tabIndex={-1}
          aria-hidden='true'
          className='relative block aspect-[594/380] overflow-hidden border border-brand-line bg-brand-photo'
        >
          <Image
            src={post.image}
            alt={post.title}
            fill
            sizes='(min-width: 1024px) 300px, (min-width: 640px) 50vw, 100vw'
            className='object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]'
          />
        </Link>
        <span className='pointer-events-none absolute left-3 top-3 bg-white/90 px-2 py-1 text-[10px] font-medium uppercase tracking-[0.1em] text-brand-ink'>
          {post.category}
        </span>
      </div>
      <CardContent className='flex flex-1 flex-col gap-3 px-0'>
        <div className='flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-brand-gray'>
          <time dateTime={post.date} className='flex items-center gap-1.5'>
            <CalendarDays className='size-3.5' aria-hidden='true' />
            {formatPostDate(post.date, post.lang)}
          </time>
          <span className='flex items-center gap-1.5'>
            <UserRound className='size-3.5' aria-hidden='true' />
            {t('by', { name: siteConfig.name })}
          </span>
        </div>
        <h3
          lang={LOCALE_TAGS[post.lang]}
          className='line-clamp-2 text-base font-medium leading-snug text-brand-ink underline-offset-4 group-hover:underline'
        >
          <Link href={href} prefetch={false}>
            {post.title}
          </Link>
        </h3>
      </CardContent>
      <CardFooter className='border-0 bg-transparent px-0 py-0'>
        <Link
          href={href}
          prefetch={false}
          className='inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.1em] text-brand-ink transition-colors hover:opacity-70'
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
