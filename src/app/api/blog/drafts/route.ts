import { revalidatePath } from 'next/cache';
import { Prisma } from '@prisma/client';
import { blogDraftSchema } from '@/features/blog/schemas';
import { createBlogDraft } from '@/features/blog/service';
import { toDbDate } from '@/features/blog/content';
import { businessConfig } from '@/config/business';
import {
  checkBlogApiKey,
  issueList,
  json,
  readJson,
} from '@/features/blog/api';

// Lets the daily blog-writing task save posts as unpublished drafts. Each
// draft shows on /admin/blog with a Draft badge; an admin adds a cover image
// and publishes it there. Nothing reaches the store from this endpoint.
//
// Auth: see features/blog/api.ts.

// Today's date in the store's time zone, as YYYY-MM-DD
const today = () =>
  new Intl.DateTimeFormat('en-CA', {
    timeZone: businessConfig.timeZone,
  }).format(new Date());

export async function POST(request: Request) {
  const denied = checkBlogApiKey(request);
  if (denied) return denied;

  const read = await readJson(request);
  if (!read.ok) return read.response;

  const parsed = blogDraftSchema.safeParse(read.body);
  if (!parsed.success) {
    return json(
      { error: 'Invalid draft', details: issueList(parsed.error.issues) },
      400
    );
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
