import type { MetadataRoute } from 'next';
import { absoluteUrl, languageAlternates } from '@/lib/metadata';
import { LOCALES, localePath } from '@/i18n/locales';

// Pure, so it is unit-tested; app/sitemap.ts feeds it from the database.

// Pages with no date of their own: no lastModified (Google ignores a
// lastmod that is always "now").
const FIXED_PAGES = [
  '/blog',
  '/faq',
  '/contact',
  '/privacy-policy',
  '/terms-and-conditions',
];

export type SitemapProduct = {
  slug: string;
  // null when the product's category is hidden (no listing to index)
  categorySlug: string | null;
  // null when the product has no subcategory, or it is hidden
  subcategorySlug?: string | null;
  images: string[];
  updatedAt: Date;
};

// The one indexable view of a category, or of a subcategory inside it, by
// their slugs (see the search page's metadata)
export function categoryPath(slug: string, subcategorySlug?: string | null) {
  const path = `/search?category=${encodeURIComponent(slug)}`;
  return subcategorySlug
    ? `${path}&sub=${encodeURIComponent(subcategorySlug)}`
    : path;
}

const xmlEscape = (url: string) => url.replace(/&/g, '&amp;');

const latest = (dates: Date[]) =>
  dates.length
    ? new Date(Math.max(...dates.map((d) => d.getTime())))
    : undefined;

export function buildSitemap({
  products,
  posts,
}: {
  products: SitemapProduct[];
  // hasSinhala: the post has its own Sinhala page (/si/blog/slug)
  posts: { slug: string; date: string; hasSinhala?: boolean }[];
}): MetadataRoute.Sitemap {
  const newest = latest(products.map((p) => p.updatedAt));

  // Category and subcategory listings, by path, with their products' dates
  const categories = new Map<string, Date[]>();
  const add = (path: string, date: Date) =>
    categories.set(path, [...(categories.get(path) ?? []), date]);
  for (const p of products) {
    if (!p.categorySlug) continue;
    add(categoryPath(p.categorySlug), p.updatedAt);
    if (p.subcategorySlug) {
      add(categoryPath(p.categorySlug, p.subcategorySlug), p.updatedAt);
    }
  }

  return [
    ...translated('/', { lastModified: newest }),
    ...translated('/search', { lastModified: newest }),
    ...[...categories].flatMap(([path, dates]) =>
      translated(path, { lastModified: latest(dates) })
    ),
    ...products.flatMap((p) =>
      translated(`/product/${p.slug}`, {
        lastModified: p.updatedAt,
        // Image sitemap: product photos can show in Google Images
        images: p.images.map((src) => absoluteUrl(src)),
      })
    ),
    // A post with a Sinhala version is listed in both languages; one
    // without has only its English URL
    ...posts.flatMap((post) => {
      const path = `/blog/${post.slug}`;
      const lastModified = new Date(`${post.date}T00:00:00Z`);
      return post.hasSinhala
        ? translated(path, { lastModified })
        : [{ url: absoluteUrl(path), lastModified }];
    }),
    ...FIXED_PAGES.flatMap((path) => translated(path)),
  ];
}

type SitemapEntry = MetadataRoute.Sitemap[number];

// A page in every store language (English unprefixed, Sinhala under /si),
// each entry listing all versions as hreflang alternates. Next writes <loc>
// and the alternates' hrefs as given, so the & between params is escaped.
function translated(
  path: string,
  fields: Omit<SitemapEntry, 'url' | 'alternates'> = {}
): SitemapEntry[] {
  const languages = Object.fromEntries(
    Object.entries(languageAlternates(path)).map(([tag, href]) => [
      tag,
      xmlEscape(absoluteUrl(href)),
    ])
  );
  return LOCALES.map((locale) => ({
    url: xmlEscape(absoluteUrl(localePath(locale, path))),
    ...fields,
    alternates: { languages },
  }));
}
