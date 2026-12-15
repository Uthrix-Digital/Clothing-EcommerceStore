import { checkBlogApiKey, json } from '@/features/blog/api';
import { listBlogPostsForApi } from '@/features/blog/service';
import { fromDbDate } from '@/features/blog/content';

// Every post (drafts too) for the writing task: slug, title, state, date.
// Auth: see features/blog/api.ts.
export async function GET(request: Request) {
  const denied = checkBlogApiKey(request);
  if (denied) return denied;

  const posts = await listBlogPostsForApi();
  return json(
    posts.map((post) => ({
      ...post,
      publishedAt: fromDbDate(post.publishedAt),
    })),
    200
  );
}
