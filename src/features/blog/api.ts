import 'server-only';

import { createHash, timingSafeEqual } from 'node:crypto';

// Shared by the blog API route handlers (/api/blog/drafts, /api/blog/posts)
// that the daily writing task calls. Auth is one key:
// `Authorization: Bearer <BLOG_DRAFTS_API_KEY>`. With the variable unset every
// endpoint answers 404, so the API is off by default.

export const json = (body: unknown, status: number) =>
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

// null when the request may go on, otherwise the response to send
export function checkBlogApiKey(request: Request) {
  const key = process.env.BLOG_DRAFTS_API_KEY;
  if (!key) return json({ error: 'Not found' }, 404);
  if (!hasValidKey(request, key)) return json({ error: 'Unauthorized' }, 401);
  return null;
}

export async function readJson(request: Request) {
  try {
    return { ok: true as const, body: (await request.json()) as unknown };
  } catch {
    return { ok: false as const, response: json({ error: 'Send JSON' }, 400) };
  }
}

export const issueList = (issues: { path: PropertyKey[]; message: string }[]) =>
  issues.map(
    (issue) => `${issue.path.map(String).join('.') || 'body'}: ${issue.message}`
  );
