import type { MetadataRoute } from 'next';
import { absoluteUrl } from '@/lib/metadata';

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
  posts: { slug: string; date: string }[];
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
    { url: absoluteUrl('/'), lastModified: newest },
    { url: absoluteUrl('/search'), lastModified: newest },
    ...[...categories].map(([path, dates]) => ({
      // Next writes <loc> as given, so the & between params is escaped here
      url: xmlEscape(absoluteUrl(path)),
      lastModified: latest(dates),
    })),
    ...products.map((p) => ({
      url: absoluteUrl(`/product/${p.slug}`),
      lastModified: p.updatedAt,
      // Image sitemap: product photos can show in Google Images
      images: p.images.map((src) => absoluteUrl(src)),
    })),
    ...posts.map((post) => ({
      url: absoluteUrl(`/blog/${post.slug}`),
      lastModified: new Date(`${post.date}T00:00:00Z`),
    })),
    ...FIXED_PAGES.map((path) => ({ url: absoluteUrl(path) })),
  ];
}
