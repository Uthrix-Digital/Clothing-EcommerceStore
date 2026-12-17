import { useTranslations } from 'next-intl';
import Image from 'next/image';
import { Link } from '@/i18n/navigation';
import { ArrowRightIcon, CalendarDays } from 'lucide-react';
import { formatPostDate } from '@/features/blog/content';
import { BlogPostSummary } from '@/features/blog/types';
import { LOCALE_TAGS } from '@/i18n/locales';

const BlogCard = ({
  post,
  priority,
}: {
  post: BlogPostSummary;
  priority?: boolean;
}) => {
  const t = useTranslations('blog');
  const href = `/blog/${post.slug}`;

  return (
    <article className='group flex flex-col gap-5 rounded-2xl border border-brand-line bg-white p-3 transition-shadow hover:shadow-card md:p-4 md:pb-6'>
      <div className='relative'>
        <Link
          href={href}
          className='relative block aspect-[594/320] overflow-hidden rounded-xl bg-muted'
        >
          <Image
            src={post.image}
            alt={post.title}
            fill
            preload={priority}
            sizes='(min-width: 1024px) 860px, 100vw'
            className='object-cover transition-transform duration-500 group-hover:scale-105'
          />
        </Link>
        <span className='pointer-events-none absolute left-3 top-3 rounded-md bg-brand-teal px-2.5 py-1 text-xs font-bold text-white'>
          {post.category}
        </span>
      </div>
      <div className='flex flex-col gap-3 px-1 md:px-2'>
        <time
          dateTime={post.date}
          className='flex w-fit items-center gap-1.5 text-xs font-semibold text-brand-gray'
        >
          <CalendarDays className='size-4 text-brand-teal' />
          {formatPostDate(post.date, post.lang)}
        </time>
        <Link href={href}>
          {/* On the Sinhala store, posts without a Sinhala version stay
              English */}
          <h2
            lang={LOCALE_TAGS[post.lang]}
            className='text-xl font-bold leading-snug text-brand-navy transition-colors group-hover:text-brand-teal md:text-2xl'
          >
            {post.title}
          </h2>
        </Link>
        <p
          lang={LOCALE_TAGS[post.lang]}
          className='text-[15px] leading-relaxed text-brand-body'
        >
          {post.excerpt}
        </p>
        <Link
          href={href}
          className='mt-1 inline-flex w-fit items-center gap-1.5 text-sm font-bold text-brand-navy transition-colors hover:text-brand-teal'
        >
          {t('readMore')}
          <ArrowRightIcon className='size-4' aria-hidden='true' />
          <span className='sr-only'>: {post.title}</span>
        </Link>
      </div>
    </article>
  );
};

export default BlogCard;
