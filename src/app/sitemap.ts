import type { MetadataRoute } from 'next';
import { getCatalogForCrawlers } from '@/features/products/queries';
import { getPublishedPostRefs } from '@/features/blog/queries';
import { buildSitemap } from '@/lib/sitemap';

// /sitemap.xml: every page worth finding in search. Rebuilt at most hourly;
// a product edit also tells Bing at once (IndexNow, features/products).
export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [products, posts] = await Promise.all([
    getCatalogForCrawlers(),
    getPublishedPostRefs(),
  ]);

  return buildSitemap({
    products: products.map((p) => ({
      slug: p.slug,
      categorySlug: p.categorySlug,
      subcategorySlug: p.subcategorySlug,
      images: p.images,
      updatedAt: new Date(p.updatedAt),
    })),
    posts: posts.map((post) => ({
      slug: post.slug,
      date: post.date,
      hasSinhala: post.hasSinhala,
    })),
  });
}
