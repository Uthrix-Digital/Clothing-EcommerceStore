// query-string (via the lib/utils barrel) is ESM-only and unused here
jest.mock('query-string', () => ({}));

import { siteConfig } from '@/config/site';
import { FREE_SHIPPING_THRESHOLD, SHIPPING_FEE } from '@/features/bag/pricing';
import { buildLlmsFullTxt, buildLlmsTxt, LlmsProduct } from '@/lib/llms';
import { absoluteUrl } from '@/lib/metadata';
import { alternatesFor } from '@/lib/metadata';
import { buildSitemap, categoryPath } from '@/lib/sitemap';
import {
  blogPostingJsonLd,
  breadcrumbJsonLd,
  faqJsonLd,
  organizationJsonLd,
  productJsonLd,
} from '@/lib/structured-data';

const base = siteConfig.url;

describe('buildSitemap', () => {
  const sitemap = buildSitemap({
    products: [
      {
        slug: 'teddy',
        categorySlug: 'soft-toys',
        images: ['/api/files/products/a.jpg'],
        updatedAt: new Date('2026-11-01T00:00:00Z'),
      },
      {
        slug: 'puppets',
        categorySlug: 'soft-toys',
        subcategorySlug: 'hand-puppets',
        images: [],
        updatedAt: new Date('2026-11-20T00:00:00Z'),
      },
      {
        slug: 'secret',
        categorySlug: null,
        images: [],
        updatedAt: new Date('2026-11-25T00:00:00Z'),
      },
    ],
    posts: [
      { slug: 'play', date: '2026-10-05' },
      { slug: 'felt', date: '2026-12-01', hasSinhala: true },
    ],
  });
  const byUrl = new Map(sitemap.map((entry) => [entry.url, entry]));

  it('lists home, shop, categories, products, posts and fixed pages', () => {
    expect([...byUrl.keys()]).toEqual(
      expect.arrayContaining([
        `${base}/`,
        `${base}/search`,
        `${base}/search?category=soft-toys`,
        `${base}/product/teddy`,
        `${base}/product/puppets`,
        `${base}/blog/play`,
        `${base}/faq`,
      ])
    );
  });

  it('dates home and a category by their newest product', () => {
    expect(byUrl.get(`${base}/`)?.lastModified).toEqual(
      new Date('2026-11-25T00:00:00Z')
    );
    expect(
      byUrl.get(absoluteUrl(categoryPath('soft-toys')))?.lastModified
    ).toEqual(new Date('2026-11-20T00:00:00Z'));
  });

  it('lists subcategories with their newest product, & escaped for XML', () => {
    expect(categoryPath('soft-toys', 'hand-puppets')).toBe(
      '/search?category=soft-toys&sub=hand-puppets'
    );
    expect(
      byUrl.get(`${base}/search?category=soft-toys&amp;sub=hand-puppets`)
        ?.lastModified
    ).toEqual(new Date('2026-11-20T00:00:00Z'));
  });

  it('leaves out hidden categories but keeps their products', () => {
    const categoryUrls = [...byUrl.keys()].filter(
      (url) => url.includes('?category=') && !url.includes('/si/')
    );
    expect(categoryUrls).toEqual([
      `${base}/search?category=soft-toys`,
      `${base}/search?category=soft-toys&amp;sub=hand-puppets`,
    ]);
    expect(byUrl.has(`${base}/product/secret`)).toBe(true);
  });

  it('lists each store page in English and Sinhala, with reciprocal hreflang', () => {
    const en = byUrl.get(`${base}/product/teddy`);
    const si = byUrl.get(`${base}/si/product/teddy`);
    const languages = {
      'en-LK': `${base}/product/teddy`,
      'si-LK': `${base}/si/product/teddy`,
      'x-default': `${base}/product/teddy`,
    };
    expect(en?.alternates?.languages).toEqual(languages);
    expect(si?.alternates?.languages).toEqual(languages);
    expect(byUrl.get(`${base}/si`)?.alternates?.languages).toMatchObject({
      'en-LK': `${base}/`,
    });
    expect(
      byUrl.get(`${base}/si/search?category=soft-toys&amp;sub=hand-puppets`)
    ).toBeDefined();
  });

  it('lists a post without a Sinhala version once, in English', () => {
    expect(byUrl.has(`${base}/blog/play`)).toBe(true);
    expect(byUrl.has(`${base}/si/blog/play`)).toBe(false);
  });

  it('lists a post with a Sinhala version in both languages', () => {
    const languages = {
      'en-LK': `${base}/blog/felt`,
      'si-LK': `${base}/si/blog/felt`,
      'x-default': `${base}/blog/felt`,
    };
    expect(byUrl.get(`${base}/blog/felt`)?.alternates?.languages).toEqual(
      languages
    );
    expect(byUrl.get(`${base}/si/blog/felt`)?.alternates?.languages).toEqual(
      languages
    );
  });

  it('gives product images as absolute URLs', () => {
    expect(byUrl.get(`${base}/product/teddy`)?.images).toEqual([
      `${base}/api/files/products/a.jpg`,
    ]);
  });

  it('never lists private pages', () => {
    for (const url of byUrl.keys()) {
      expect(url).not.toMatch(/\/(admin|bag|user|order|sign-in|api\/auth)/);
    }
  });
});

const product = {
  id: 'p1',
  name: 'Felt Teddy',
  slug: 'felt-teddy',
  description: 'A soft handmade teddy.',
  category: 'Soft Toys',
  categorySlug: 'soft-toys',
  brand: 'kokokids',
  images: ['/api/files/products/a.jpg'],
  price: '1500.00',
  stock: 3,
  rating: '4.50',
  numReviews: 2,
};

// The parts of the Product JSON-LD these tests read
type ProductLd = {
  '@type': string;
  image: string[];
  offers: {
    availability: string;
    shippingDetails: { shippingRate: { value: string } };
  };
  aggregateRating?: unknown;
};

describe('productJsonLd', () => {
  it('describes the offer in LKR with stock, shipping and returns', () => {
    const data = productJsonLd(product) as unknown as ProductLd;
    expect(data['@type']).toBe('Product');
    expect(data.image).toEqual([`${base}/api/files/products/a.jpg`]);
    expect(data.offers).toMatchObject({
      price: '1500.00',
      priceCurrency: 'LKR',
      availability: 'https://schema.org/InStock',
      hasMerchantReturnPolicy: { merchantReturnDays: 7 },
    });
    expect(data.offers.shippingDetails.shippingRate.value).toBe(
      SHIPPING_FEE.toFixed(2)
    );
    expect(data.aggregateRating).toMatchObject({
      ratingValue: '4.5',
      reviewCount: 2,
    });
  });

  it('ships free above the threshold, marks sold-out and skips no-review ratings', () => {
    const data = productJsonLd({
      ...product,
      price: String(FREE_SHIPPING_THRESHOLD + 1),
      stock: 0,
      numReviews: 0,
    }) as unknown as ProductLd;
    expect(data.offers.shippingDetails.shippingRate.value).toBe('0.00');
    expect(data.offers.availability).toBe('https://schema.org/OutOfStock');
    expect(data.aggregateRating).toBeUndefined();
  });

  it('lists gallery clips as VideoObjects, and none without clips', () => {
    expect(productJsonLd(product)).not.toHaveProperty('subjectOf');
    const data = productJsonLd({
      ...product,
      videos: [
        {
          url: '/api/files/products/v.mp4',
          poster: '/api/files/products/v.jpg',
          duration: 75,
          width: 720,
          height: 1280,
          uploadedAt: '2026-12-17T10:00:00.000Z',
        },
      ],
    });
    expect(data.subjectOf).toEqual([
      expect.objectContaining({
        '@type': 'VideoObject',
        name: product.name,
        contentUrl: `${base}/api/files/products/v.mp4`,
        thumbnailUrl: [`${base}/api/files/products/v.jpg`],
        uploadDate: '2026-12-17T10:00:00.000Z',
        duration: 'PT1M15S',
      }),
    ]);
  });
});

describe('blogPostingJsonLd', () => {
  const post = {
    slug: 'felt',
    title: 'Felt toys',
    excerpt: 'Why felt toys help.',
    date: '2026-12-01',
    image: '/api/files/blog/a.jpg',
    category: 'Education and Development',
    tags: ['felt'],
  };

  it('points at the English URL for an English post', () => {
    expect(blogPostingJsonLd({ ...post, lang: 'en' })).toMatchObject({
      url: `${base}/blog/felt`,
      inLanguage: 'en-LK',
    });
  });

  it('points at the Sinhala URL for a Sinhala post', () => {
    expect(blogPostingJsonLd({ ...post, lang: 'si' })).toMatchObject({
      url: `${base}/si/blog/felt`,
      inLanguage: 'si-LK',
    });
  });
});

describe('breadcrumbJsonLd', () => {
  it('numbers linked steps and ends on the current page', () => {
    expect(
      breadcrumbJsonLd([
        { label: 'Home', href: '/' },
        { label: 'Not a page' },
        { label: 'Felt Teddy' },
      ])
    ).toEqual({
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: `${base}/` },
        { '@type': 'ListItem', position: 2, name: 'Felt Teddy' },
      ],
    });
  });

  it('is null for a single crumb', () => {
    expect(breadcrumbJsonLd([{ label: 'Home' }])).toBeNull();
  });
});

describe('organizationJsonLd and faqJsonLd', () => {
  it('leaves bare network home pages out of sameAs', () => {
    const data = organizationJsonLd() as { sameAs?: string[] };
    expect(data.sameAs ?? []).not.toContain('https://pinterest.com');
  });

  it('turns FAQs into questions and answers', () => {
    expect(faqJsonLd([{ q: 'How?', text: 'Like this.' }])).toMatchObject({
      '@type': 'FAQPage',
      mainEntity: [
        {
          '@type': 'Question',
          name: 'How?',
          acceptedAnswer: { '@type': 'Answer', text: 'Like this.' },
        },
      ],
    });
  });
});

describe('llms.txt', () => {
  const products: LlmsProduct[] = [
    product,
    { ...product, name: 'Ball [big]', slug: 'ball', stock: 0, numReviews: 0 },
  ];

  it('starts with the store name, summary and shopping facts', () => {
    const txt = buildLlmsTxt(products);
    expect(txt.startsWith(`# ${siteConfig.name}\n\n> `)).toBe(true);
    expect(txt).toContain('cash on delivery');
    expect(txt).toContain(
      `[Soft Toys](${base}/search?category=soft-toys): 2 products`
    );
  });

  it('links each product with price and availability', () => {
    const txt = buildLlmsTxt(products);
    expect(txt).toContain(`[Felt Teddy](${base}/product/felt-teddy)`);
    // Brackets in a name would break the Markdown link
    expect(txt).toContain(`[Ball big](${base}/product/ball)`);
    expect(txt).toMatch(/out of stock/);
    expect(txt).toContain(`${base}/llms-full.txt`);
  });

  it('gives the full catalogue with descriptions and ratings', () => {
    const txt = buildLlmsFullTxt(products);
    expect(txt).toContain('## Catalogue (2 products)');
    expect(txt).toContain('A soft handmade teddy.');
    expect(txt).toContain('Rating: 4.5 out of 5 (2 reviews)');
  });
});

describe('alternatesFor', () => {
  it('gives each language its own canonical and the same hreflang set', () => {
    const languages = {
      'en-LK': '/faq',
      'si-LK': '/si/faq',
      'x-default': '/faq',
    };
    expect(alternatesFor('/faq', 'en')).toEqual({
      canonical: '/faq',
      languages,
    });
    expect(alternatesFor('/faq', 'si')).toEqual({
      canonical: '/si/faq',
      languages,
    });
  });

  it('maps the home page to /si', () => {
    expect(alternatesFor('/', 'si').canonical).toBe('/si');
  });

  it('points English-only pages at the English URL', () => {
    expect(alternatesFor('/blog/play', 'si', { englishOnly: true })).toEqual({
      canonical: '/blog/play',
      languages: { 'en-LK': '/blog/play', 'x-default': '/blog/play' },
    });
  });
});
