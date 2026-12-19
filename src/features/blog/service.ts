import 'server-only';

import { prisma } from '@/lib/db/prisma';
import { files, keyFromFileUrl } from '@/lib/storage';
import { sanitizeRichText } from '@/lib/rich-text';
import { blogContentHtml } from '@/features/blog/content';

// Post content as it is stored and rendered: HTML limited to what the editor
// makes. Plain text (older posts, or a draft sent without tags) becomes
// paragraphs first.
export const sanitizeBlogContent = (content: string) =>
  sanitizeRichText(blogContentHtml(content));

// Deletes stored blog cover images that no post uses any more. Cleanup
// never fails the caller: a leftover file only costs storage. Images outside
// blog/ (e.g. the built-in /images/... ones) are never touched.
export async function deleteUnusedBlogImages(urls: (string | null)[]) {
  const candidates = [
    ...new Set(urls.filter((url): url is string => Boolean(url))),
  ].filter((url) => keyFromFileUrl(url)?.startsWith('blog/'));
  if (candidates.length === 0) return;

  try {
    const inUse = new Set(
      (
        await prisma.blogPost.findMany({
          where: { image: { in: candidates } },
          select: { image: true },
        })
      ).map((post) => post.image)
    );
    const keys = candidates
      .filter((url) => !inUse.has(url))
      .map((url) => keyFromFileUrl(url)!);

    if (keys.length > 0) await files.delete(keys);
  } catch (error) {
    console.error('Failed to delete unused blog images', error);
  }
}

// Saves a draft sent by the daily writing task: unpublished, no cover image.
// The caller has already checked the API key and parsed blogDraftSchema.
export async function createBlogDraft(draft: {
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  category: string;
  tags: string[];
  publishedAt: Date;
}) {
  return prisma.blogPost.create({
    data: {
      ...draft,
      content: sanitizeBlogContent(draft.content),
      image: '',
      isPublished: false,
    },
    select: { id: true, slug: true },
  });
}

// Full post for the writing task (GET /api/blog/posts/[slug]), drafts too
export async function getBlogPostForApi(slug: string) {
  return prisma.blogPost.findUnique({
    where: { slug },
    select: {
      id: true,
      slug: true,
      title: true,
      excerpt: true,
      content: true,
      category: true,
      tags: true,
      image: true,
      isPublished: true,
      publishedAt: true,
      updatedAt: true,
    },
  });
}

// Every post's address and state, so the writing task can find what to
// rewrite
export async function listBlogPostsForApi() {
  return prisma.blogPost.findMany({
    orderBy: { publishedAt: 'desc' },
    select: {
      slug: true,
      title: true,
      isPublished: true,
      publishedAt: true,
    },
  });
}

// Saves a rewrite of a post's words. The caller has checked the key and
// parsed blogPostPatchSchema. Returns null when no post has the slug.
export async function updateBlogPostWords(
  slug: string,
  patch: {
    title?: string;
    excerpt?: string;
    content?: string;
    category?: string;
    tags?: string[];
  }
) {
  const existing = await prisma.blogPost.findUnique({
    where: { slug },
    select: { id: true },
  });
  if (!existing) return null;

  return prisma.blogPost.update({
    where: { id: existing.id },
    data: {
      ...patch,
      ...(patch.content !== undefined && {
        content: sanitizeBlogContent(patch.content),
      }),
    },
    select: { slug: true, isPublished: true },
  });
}
