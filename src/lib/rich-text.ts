import sanitizeHtml from 'sanitize-html';
import { siteConfig } from '@/config/site';

// Server code only (sanitize-html is large): import from actions, queries
// and server components, never from a 'use client' file.

// Rich text from the admin editor (RichTextEditor) is stored as HTML. Only
// the tags and attributes the editor can produce survive: no scripts, styles,
// event handlers, images or iframes. Run on save and again on render, so rows
// changed straight in the DB can't inject markup either.
const TAGS = [
  'p',
  'br',
  'h2',
  'h3',
  'h4',
  'strong',
  'b',
  'em',
  'i',
  'u',
  's',
  'code',
  'pre',
  'a',
  'ul',
  'ol',
  'li',
  'blockquote',
  'hr',
];

// Any block may carry a text direction (the editor sets dir="auto" so
// Sinhala, Tamil or Hebrew lines align themselves)
// (other values are dropped by the '*' transform below).
const DIRECTIONS = ['ltr', 'rtl', 'auto'];
const EXTRA_ATTRIBUTES: Record<string, string[]> = {
  a: ['href', 'target', 'rel'],
  ol: ['start'],
};

// Keeps dir only when it is one of DIRECTIONS
function withValidDir(attribs: sanitizeHtml.Attributes) {
  const { dir, ...rest } = attribs;
  return dir && DIRECTIONS.includes(dir) ? { ...rest, dir } : rest;
}

// Hosts of this store (with and without www): links to them are internal
const siteHost = new URL(siteConfig.url).hostname.replace(/^www\./, '');
const OWN_HOSTS = new Set([siteHost, `www.${siteHost}`]);

// https://kokokids.lk/search?q=x → /search?q=x, so a link to the store
// itself stays in the tab and passes rank like any other internal link
function toInternalPath(href: string) {
  try {
    const url = new URL(href);
    if (!/^https?:$/.test(url.protocol) || !OWN_HOSTS.has(url.hostname)) {
      return href;
    }
    return `${url.pathname}${url.search}${url.hash}`;
  } catch {
    return href;
  }
}

const OPTIONS: sanitizeHtml.IOptions = {
  allowedTags: TAGS,
  allowedAttributes: Object.fromEntries(
    TAGS.map((tag) => [tag, ['dir', ...(EXTRA_ATTRIBUTES[tag] ?? [])]])
  ),
  allowedSchemes: ['http', 'https', 'mailto', 'tel'],
  allowedSchemesAppliedToAttributes: ['href'],
  allowProtocolRelative: false,
  transformTags: {
    // Links to other sites open in a new tab and never pass rank or the
    // opener; links to this store become paths
    a: (tagName, attribs) => {
      const { href: rawHref, dir } = withValidDir(
        attribs
      ) as sanitizeHtml.Attributes;
      const href = rawHref ? toInternalPath(rawHref) : rawHref;
      return {
        tagName,
        attribs: {
          ...(href ? { href } : {}),
          ...(dir ? { dir } : {}),
          ...(href && /^https?:/i.test(href)
            ? { target: '_blank', rel: 'noopener noreferrer nofollow' }
            : {}),
        },
      };
    },
    // Old content may use h1; the page already has its H1
    h1: (_tagName, attribs) => ({
      tagName: 'h2',
      attribs: withValidDir(attribs),
    }),
    '*': (tagName, attribs) => ({ tagName, attribs: withValidDir(attribs) }),
  },
};

// Empty paragraphs the editor leaves at the start or end (Enter at the end)
const EDGE_EMPTY_BLOCKS =
  /^(\s*<p[^>]*>\s*(<br\s*\/?>)?\s*<\/p>)+|(\s*<p[^>]*>\s*(<br\s*\/?>)?\s*<\/p>)+\s*$/g;

export function sanitizeRichText(html: string): string {
  return sanitizeHtml(html ?? '', OPTIONS)
    .replace(EDGE_EMPTY_BLOCKS, '')
    .trim();
}

// Plain text of rich HTML (block ends become line breaks)
export function richTextToPlain(html: string): string {
  return sanitizeHtml(
    (html ?? '').replace(/<\/(p|h[1-6]|li|blockquote)>|<br\s*\/?>/gi, '$&\n'),
    { allowedTags: [], allowedAttributes: {} }
  )
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

// An editor that was cleared still holds "<p></p>"
export function isRichTextEmpty(html: string | null | undefined): boolean {
  return !html || richTextToPlain(html).length === 0;
}
