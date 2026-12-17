// Client-safe helpers for post content and dates.
import type { Locale } from '@/i18n/locales';

// Post content is rich text (HTML from RichTextEditor or the drafts API).
// Posts written before that are plain text: a blank line starts a new
// paragraph, and a single line break stays a line break inside it.
// blogContentHtml turns either into HTML, so old posts still read well;
// sanitize the result (sanitizeBlogContent in service.ts) before storing or
// rendering it.

// Rich content starts with a block tag; plain text never does
const HTML_START = /^\s*<(p|h[1-6]|ul|ol|blockquote|pre|hr|div)\b/i;

export const isHtmlContent = (content: string) => HTML_START.test(content);

const escapeHtml = (text: string) =>
  text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

export function toParagraphs(content: string) {
  return content
    .replace(/\r\n?/g, '\n')
    .split(/\n\s*\n/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);
}

export function blogContentHtml(content: string) {
  if (!content || isHtmlContent(content)) return content ?? '';
  return toParagraphs(content)
    .map(
      (paragraph) => `<p>${escapeHtml(paragraph).replace(/\n/g, '<br>')}</p>`
    )
    .join('');
}

// The words of the content, without tags (for length checks in the schema)
export const contentText = (content: string) =>
  content
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

// "Wooden toys, Top Toy, wooden toys" → ['Wooden toys', 'Top Toy']
export function parseTags(value: string) {
  const seen = new Set<string>();
  const tags: string[] = [];
  for (const raw of value.split(',')) {
    const tag = raw.trim().replace(/\s+/g, ' ');
    if (!tag || seen.has(tag.toLowerCase())) continue;
    seen.add(tag.toLowerCase());
    tags.push(tag);
  }
  return tags;
}

// BlogPost.publishedAt is a Postgres DATE: Prisma reads and writes it as a
// Date at UTC midnight. The app passes 'YYYY-MM-DD' strings around.
export const toDbDate = (date: string) => new Date(`${date}T00:00:00Z`);
export const fromDbDate = (date: Date) => date.toISOString().slice(0, 10);

// "March 24, 2024" in English; Sinhala posts show the Sinhala date
const POST_DATE_LOCALES: Record<Locale, string> = {
  en: 'en-US',
  si: 'si-LK',
};

export function formatPostDate(date: string, locale: Locale = 'en') {
  return new Date(`${date}T00:00:00Z`).toLocaleDateString(
    POST_DATE_LOCALES[locale],
    {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
      timeZone: 'UTC',
    }
  );
}
