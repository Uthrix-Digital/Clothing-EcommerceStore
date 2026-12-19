import { after } from 'next/server';
import { revalidatePath, revalidateTag } from 'next/cache';
import {
  checkBlogApiKey,
  issueList,
  json,
  readJson,
} from '@/features/blog/api';
import { blogPostPatchSchema } from '@/features/blog/schemas';
import {
  getBlogPostForApi,
  updateBlogPostWords,
} from '@/features/blog/service';
import { fromDbDate } from '@/features/blog/content';
import { BLOG_CACHE_TAG } from '@/features/blog/constants';
import { notifyIndexNow } from '@/lib/indexnow';

// One post for the writing task. GET returns it whole (to keep a backup
// before a rewrite); PATCH rewrites its words: title, summary, content,
// category, tags. The slug, cover image, date and published state never
// change here, so a published post stays live at the same address.
// Auth: see features/blog/api.ts.

type Params = { params: Promise<{ slug: string }> };

export async function GET(request: Request, { params }: Params) {
  const denied = checkBlogApiKey(request);
  if (denied) return denied;

  const post = await getBlogPostForApi((await params).slug);
  if (!post) return json({ error: 'Post not found' }, 404);

  return json(
    {
      ...post,
      publishedAt: fromDbDate(post.publishedAt),
      updatedAt: post.updatedAt.toISOString(),
    },
    200
  );
}

export async function PATCH(request: Request, { params }: Params) {
  const denied = checkBlogApiKey(request);
  if (denied) return denied;

  const read = await readJson(request);
  if (!read.ok) return read.response;

  const parsed = blogPostPatchSchema.safeParse(read.body);
  if (!parsed.success) {
    return json(
      { error: 'Invalid post', details: issueList(parsed.error.issues) },
      400
    );
  }

  try {
    const post = await updateBlogPostWords((await params).slug, parsed.data);
    if (!post) return json({ error: 'Post not found' }, 404);

    // Same pages the admin actions refresh (features/blog/actions.ts)
    revalidateTag(BLOG_CACHE_TAG, { expire: 0 });
    revalidatePath('/admin/blog');
    revalidatePath('/blog', 'layout');
    revalidatePath('/sitemap.xml');
    if (post.isPublished) {
      const paths = ['/blog', `/blog/${post.slug}`];
      after(() => notifyIndexNow(paths));
    }

    return json({ slug: post.slug, isPublished: post.isPublished }, 200);
  } catch (error) {
    console.error('Failed to update blog post', error);
    return json({ error: 'Could not save the post' }, 500);
  }
}
