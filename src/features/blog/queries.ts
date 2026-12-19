import 'server-only';

import { unstable_cache } from 'next/cache';
import { z } from 'zod';
import { Prisma } from '@prisma/client';
import { prisma } from '@/lib/db/prisma';
import { convertToPlainObject } from '@/lib/utils';
import { PAGE_SIZE } from '@/config/pagination';
import { blogContentHtml, fromDbDate } from '@/features/blog/content';
import {
  BLOG_CACHE_SECONDS,
  BLOG_CACHE_TAG,
  BLOG_PAGE_SIZE,
  BLOG_RECENT_LIMIT,
  HOME_BLOG_LIMIT,
} from '@/features/blog/constants';
import { BlogFilters, BlogPost, BlogPostSummary } from '@/features/blog/types';

// Storefront reads only ever see published posts, and are cached across
// requests under BLOG_CACHE_TAG: the blog costs no database round trip until
// an admin changes a post. Outside the /blog pages and the sitemap, only the
// home page's "Latest articles" reads it (a few list fields, cached).
const cached = <A extends unknown[], R>(
  fn: (...args: A) => Promise<R>,
  key: string
) =>
  unstable_cache(fn, ['blog-v2', key], {
    tags: [BLOG_CACHE_TAG],
    revalidate: BLOG_CACHE_SECONDS,
  });

const newestFirst = [
  { publishedAt: 'desc' as const },
  { createdAt: 'desc' as const },
];

// The list fields only: a post's content is loaded on its own page
const summarySelect = {
  slug: true,
  title: true,
  excerpt: true,
  image: true,
  category: true,
  publishedAt: true,
} satisfies Prisma.BlogPostSelect;

type SummaryRow = Prisma.BlogPostGetPayload<{ select: typeof summarySelect }>;

const toSummary = ({ publishedAt, ...post }: SummaryRow): BlogPostSummary => ({
  ...post,
  date: fromDbDate(publishedAt),
});

const clean = (value?: string) => value?.trim() || undefined;

function publishedWhere({
  q,
  category,
  tag,
}: BlogFilters): Prisma.BlogPostWhereInput {
  return {
    isPublished: true,
    ...(category && { category }),
    ...(tag && { tags: { has: tag } }),
    ...(q && {
      OR: [
        { title: { contains: q, mode: 'insensitive' } },
        { excerpt: { contains: q, mode: 'insensitive' } },
      ],
    }),
  };
}

async function findPublishedPage(filters: BlogFilters, page: number) {
  const where = publishedWhere(filters);
  const total = await prisma.blogPost.count({ where });
  const totalPages = Math.max(1, Math.ceil(total / BLOG_PAGE_SIZE));
  const current = Math.min(Math.max(page, 1), totalPages);

  const posts = await prisma.blogPost.findMany({
    where,
    orderBy: newestFirst,
    select: summarySelect,
    skip: (current - 1) * BLOG_PAGE_SIZE,
    take: BLOG_PAGE_SIZE,
  });

  return {
    posts: posts.map(toSummary),
    total,
    totalPages,
    page: current,
  };
}

const findPublishedPageCached = cached(findPublishedPage, 'page');

// One page of /blog. Free-text searches skip the shared cache, so made-up
// queries can't fill it.
export async function getBlogPage(filters: BlogFilters, page: number) {
  const normalized = {
    q: clean(filters.q),
    category: clean(filters.category),
    tag: clean(filters.tag),
  };
  const pageNumber = Number.isFinite(page) ? Math.floor(page) : 1;

  return normalized.q
    ? findPublishedPage(normalized, pageNumber)
    : findPublishedPageCached(normalized, pageNumber);
}

const countBy = (values: string[]) => {
  const counts = new Map<string, number>();
  for (const value of values) counts.set(value, (counts.get(value) ?? 0) + 1);
  return [...counts]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .map(([name]) => name);
};

// The sidebar: recent posts, and the categories and tags published posts
// use (most used first)
export const getBlogSidebar = cached(async () => {
  const [recent, facets] = await Promise.all([
    prisma.blogPost.findMany({
      where: { isPublished: true },
      orderBy: newestFirst,
      select: summarySelect,
      take: BLOG_RECENT_LIMIT,
    }),
    prisma.blogPost.findMany({
      where: { isPublished: true },
      select: { category: true, tags: true },
    }),
  ]);

  return {
    recent: recent.map(toSummary),
    categories: countBy(facets.map((post) => post.category)),
    tags: countBy(facets.flatMap((post) => post.tags)).slice(0, 15),
  };
}, 'sidebar');

// The home page's "Latest articles": the newest published posts, list fields
// only
export const getLatestPosts = cached(async () => {
  const posts = await prisma.blogPost.findMany({
    where: { isPublished: true },
    orderBy: newestFirst,
    select: summarySelect,
    take: HOME_BLOG_LIMIT,
  });
  return posts.map(toSummary);
}, 'latest');

// A published post by its slug, with its content (null for drafts)
export const getPublishedPost = cached(
  async (slug: string): Promise<BlogPost | null> => {
    const post = await prisma.blogPost.findFirst({
      where: { slug, isPublished: true },
      select: { ...summarySelect, content: true, tags: true, updatedAt: true },
    });
    if (!post) return null;

    const { content, tags, updatedAt, ...summary } = post;
    return {
      ...toSummary(summary),
      content,
      tags,
      updatedAt: updatedAt.toISOString(),
    };
  },
  'post'
);

// Published posts' slugs and dates, for the sitemap
export const getPublishedPostRefs = cached(async () => {
  const posts = await prisma.blogPost.findMany({
    where: { isPublished: true },
    orderBy: newestFirst,
    select: {
      slug: true,
      publishedAt: true,
      updatedAt: true,
    },
  });

  return posts.map((post) => ({
    slug: post.slug,
    date: fromDbDate(post.publishedAt),
    updatedAt: post.updatedAt.toISOString(),
  }));
}, 'refs');

// /admin/blog: every post, drafts included, newest first
export async function getBlogPostsForAdmin({
  query,
  page,
}: {
  query?: string;
  page: number;
}) {
  const q = clean(query);
  const where: Prisma.BlogPostWhereInput = q
    ? {
        OR: [
          { title: { contains: q, mode: 'insensitive' } },
          { slug: { contains: q, mode: 'insensitive' } },
          { category: { contains: q, mode: 'insensitive' } },
        ],
      }
    : {};

  const [posts, total] = await Promise.all([
    prisma.blogPost.findMany({
      where,
      orderBy: newestFirst,
      select: { ...summarySelect, id: true, isPublished: true, tags: true },
      skip: (Math.max(page, 1) - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
    }),
    prisma.blogPost.count({ where }),
  ]);

  return {
    posts: posts.map(({ id, isPublished, tags, ...post }) => ({
      ...toSummary(post),
      id,
      isPublished,
      tags,
    })),
    total,
    totalPages: Math.max(1, Math.ceil(total / PAGE_SIZE)),
  };
}

// Categories already in use, for the admin form's suggestions
export async function getBlogCategoriesInUse() {
  const rows = await prisma.blogPost.findMany({
    distinct: ['category'],
    select: { category: true },
    orderBy: { category: 'asc' },
  });
  return rows.map((row) => row.category);
}

export async function getBlogPostById(id: string) {
  // A malformed id would make Postgres reject the uuid cast
  if (!z.string().uuid().safeParse(id).success) return null;

  const post = await prisma.blogPost.findFirst({ where: { id } });
  if (!post) return null;

  return convertToPlainObject({
    id: post.id,
    title: post.title,
    slug: post.slug,
    excerpt: post.excerpt,
    // Older plain-text posts open in the editor as paragraphs
    content: blogContentHtml(post.content),
    image: post.image,
    category: post.category,
    tags: post.tags.join(', '),
    publishedAt: fromDbDate(post.publishedAt),
    isPublished: post.isPublished,
  });
}
