'use server';

import { after } from 'next/server';
import { revalidatePath, updateTag } from 'next/cache';
import { z } from 'zod';
import { Prisma } from '@prisma/client';
import { prisma } from '@/lib/db/prisma';
import { formatError } from '@/lib/utils';
import { requireAdmin } from '@/lib/auth/guards';
import { uploadPublicImage } from '@/lib/storage';
import { notifyIndexNow } from '@/lib/indexnow';
import {
  insertBlogPostSchema,
  updateBlogPostSchema,
} from '@/features/blog/schemas';
import { toDbDate } from '@/features/blog/content';
import { BLOG_CACHE_TAG } from '@/features/blog/constants';
import {
  deleteUnusedBlogImages,
  sanitizeBlogContent,
} from '@/features/blog/service';

// Upload a blog cover image to Neon Object Storage (blog/ prefix)
export async function uploadBlogImage(formData: FormData) {
  await requireAdmin();

  try {
    const url = await uploadPublicImage(formData.get('file'), 'blog/');
    return { success: true, message: 'Image uploaded', url };
  } catch (error) {
    return { success: false, message: formatError(error) };
  }
}

// Posts show on /blog, /blog/[slug] (every post's sidebar lists recent
// posts) and in the sitemap. updateTag drops the cached storefront reads
// (features/blog/queries.ts) so the change shows at once.
function revalidateBlogPages(slugs: string[]) {
  updateTag(BLOG_CACHE_TAG);
  revalidatePath('/admin/blog');
  revalidatePath('/blog', 'layout');
  revalidatePath('/sitemap.xml');
  const postPaths = [...new Set(slugs)].map((slug) => `/blog/${slug}`);
  after(() => notifyIndexNow(['/blog', ...postPaths]));
}

function blogPostError(error: unknown) {
  if (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === 'P2002'
  ) {
    return 'Another post already uses this slug';
  }
  return formatError(error);
}

export async function createBlogPost(
  data: z.input<typeof insertBlogPostSchema>
) {
  await requireAdmin();

  try {
    const { publishedAt, ...post } = insertBlogPostSchema.parse(data);
    await prisma.blogPost.create({
      data: {
        ...post,
        content: sanitizeBlogContent(post.content),
        publishedAt: toDbDate(publishedAt),
      },
      select: { id: true },
    });

    revalidateBlogPages([post.slug]);
    return {
      success: true,
      message: post.isPublished ? 'Post published' : 'Draft saved',
    };
  } catch (error) {
    return { success: false, message: blogPostError(error) };
  }
}

export async function updateBlogPost(
  data: z.input<typeof updateBlogPostSchema>
) {
  await requireAdmin();

  try {
    const { id, publishedAt, ...post } = updateBlogPostSchema.parse(data);

    const existing = await prisma.blogPost.findFirst({ where: { id } });
    if (!existing) throw new Error('Post not found');

    await prisma.blogPost.update({
      where: { id },
      data: {
        ...post,
        content: sanitizeBlogContent(post.content),
        publishedAt: toDbDate(publishedAt),
      },
      select: { id: true },
    });
    await deleteUnusedBlogImages([existing.image]);

    revalidateBlogPages([existing.slug, post.slug]);
    return { success: true, message: 'Post updated' };
  } catch (error) {
    return { success: false, message: blogPostError(error) };
  }
}

// Publish a draft or take a post off the store without opening the form
export async function setBlogPostPublished(id: string, isPublished: boolean) {
  await requireAdmin();

  try {
    // Drafts from the daily writing task arrive without a cover image
    if (isPublished) {
      const draft = await prisma.blogPost.findUnique({
        where: { id },
        select: { image: true },
      });
      if (!draft) throw new Error('Post not found');
      if (!draft.image) {
        throw new Error('Add a cover image (Edit) before publishing');
      }
    }

    const post = await prisma.blogPost.update({
      where: { id },
      data: { isPublished },
      select: { slug: true },
    });

    revalidateBlogPages([post.slug]);
    return {
      success: true,
      message: isPublished ? 'Post published' : 'Post moved to drafts',
    };
  } catch (error) {
    return { success: false, message: formatError(error) };
  }
}

export async function deleteBlogPost(id: string) {
  await requireAdmin();

  try {
    const existing = await prisma.blogPost.findFirst({ where: { id } });
    if (!existing) throw new Error('Post not found');

    await prisma.blogPost.delete({ where: { id } });
    await deleteUnusedBlogImages([existing.image]);

    revalidateBlogPages([existing.slug]);
    return { success: true, message: 'Post deleted' };
  } catch (error) {
    return { success: false, message: formatError(error) };
  }
}
