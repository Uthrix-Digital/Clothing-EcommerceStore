import { createHash, timingSafeEqual } from 'node:crypto';
import { revalidatePath } from 'next/cache';
import { Prisma } from '@prisma/client';
import { blogDraftSchema } from '@/features/blog/schemas';
import { createBlogDraft } from '@/features/blog/service';
import { toDbDate } from '@/features/blog/content';
import { businessConfig } from '@/config/business';

// Lets the daily blog-writing task save posts as unpublished drafts. Each
// draft shows on /admin/blog with a Draft badge; an admin adds a cover image
// and publishes it there. Nothing reaches the store from this endpoint.
//
// Auth: `Authorization: Bearer <BLOG_DRAFTS_API_KEY>`. With the variable unset
// the endpoint answers 404, so it is off by default.

const json = (body: unknown, status: number) =>
  Response.json(body, {
    status,
    headers: { 'Cache-Control': 'private, no-store' },
  });

const digest = (value: string) => createHash('sha256').update(value).digest();

function hasValidKey(request: Request, key: string) {
  const header = request.headers.get('authorization') ?? '';
  const token = header.startsWith('Bearer ') ? header.slice(7).trim() : '';
  // Hashing first gives equal-length buffers, so the compare is constant time
  return token.length > 0 && timingSafeEqual(digest(token), digest(key));
}

// Today's date in the store's time zone, as YYYY-MM-DD
const today = () =>
  new Intl.DateTimeFormat('en-CA', {
    timeZone: businessConfig.timeZone,
  }).format(new Date());

export async function POST(request: Request) {
  const key = process.env.BLOG_DRAFTS_API_KEY;
  if (!key) return json({ error: 'Not found' }, 404);
  if (!hasValidKey(request, key)) return json({ error: 'Unauthorized' }, 401);

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return json({ error: 'Send the draft as JSON' }, 400);
  }

  const parsed = blogDraftSchema.safeParse(body);
  if (!parsed.success) {
    const errors = parsed.error.issues.map(
      (issue) => `${issue.path.join('.') || 'body'}: ${issue.message}`
    );
    return json({ error: 'Invalid draft', details: errors }, 400);
  }

  const { publishedAt, ...draft } = parsed.data;
  try {
    const post = await createBlogDraft({
      ...draft,
      publishedAt: toDbDate(publishedAt ?? today()),
    });
    revalidatePath('/admin/blog');
    return json({ id: post.id, slug: post.slug, status: 'draft' }, 201);
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === 'P2002'
    ) {
      return json({ error: 'Another post already uses this slug' }, 409);
    }
    console.error('Failed to save blog draft', error);
    return json({ error: 'Could not save the draft' }, 500);
  }
}
