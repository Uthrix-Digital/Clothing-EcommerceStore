import { LOCALES, LOCALE_TAGS, localePath, type Locale } from '@/i18n/locales';
// schema.org JSON-LD for search engines and AI assistants: the store, its
// products, breadcrumbs, blog posts and FAQ. Pure builders (unit-tested);
// pages render them with <JsonLd> (components/shared/json-ld.tsx).
// Check changes with Google's Rich Results Test.
import { siteConfig } from '@/config/site';
import { currencyConfig } from '@/config/currency';
import { FREE_SHIPPING_THRESHOLD, SHIPPING_FEE } from '@/features/bag/pricing';
import { absoluteUrl } from '@/lib/metadata';
import { isoDuration, type ProductVideo } from '@/features/products/videos';

type Json = Record<string, unknown>;

// Returns, as the terms page states them (terms-and-conditions, "Returns
// and refunds"). Change both together.
export const RETURN_WINDOW_DAYS = 7;

const ORG_ID = absoluteUrl('/#organization');
const WEBSITE_ID = absoluteUrl('/#website');

// Profile links only: a bare network home page (https://pinterest.com) says
// nothing about the store
const sameAs = Object.values(siteConfig.socials).filter(
  (url: string) => url && new URL(url).pathname.replace(/\/+$/, '') !== ''
);

const returnPolicy = {
  '@type': 'MerchantReturnPolicy',
  applicableCountry: siteConfig.country.code,
  returnPolicyCategory: 'https://schema.org/MerchantReturnFiniteReturnWindow',
  merchantReturnDays: RETURN_WINDOW_DAYS,
  returnMethod: 'https://schema.org/ReturnByMail',
  merchantReturnLink: absoluteUrl('/terms-and-conditions#returns'),
};

// The store itself: every page (root layout)
export function organizationJsonLd(): Json {
  return {
    '@context': 'https://schema.org',
    '@type': 'OnlineStore',
    '@id': ORG_ID,
    name: siteConfig.name,
    slogan: siteConfig.tagline,
    description: siteConfig.description,
    url: absoluteUrl('/'),
    logo: absoluteUrl('/icons/icon-512.png'),
    email: siteConfig.contact.email,
    telephone: siteConfig.contact.phone,
    areaServed: { '@type': 'Country', name: siteConfig.country.name },
    currenciesAccepted: currencyConfig.code,
    paymentAccepted: 'Cash on delivery, Bank transfer',
    contactPoint: {
      '@type': 'ContactPoint',
      contactType: 'customer service',
      email: siteConfig.contact.email,
      telephone: siteConfig.contact.phone,
      areaServed: siteConfig.country.code,
      availableLanguage: ['English'],
    },
    hasMerchantReturnPolicy: returnPolicy,
    ...(sameAs.length && { sameAs }),
  };
}

// The site and its search box: every page (root layout)
export function websiteJsonLd(): Json {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': WEBSITE_ID,
    name: siteConfig.name,
    url: absoluteUrl('/'),
    publisher: { '@id': ORG_ID },
    // The store in English and Sinhala (/si)
    inLanguage: LOCALES.map((locale) => LOCALE_TAGS[locale]),
    potentialAction: {
      '@type': 'SearchAction',
      target: {
        '@type': 'EntryPoint',
        urlTemplate: `${absoluteUrl('/search')}?q={search_term_string}`,
      },
      'query-input': 'required name=search_term_string',
    },
  };
}

export type JsonLdProduct = {
  id: string;
  name: string;
  slug: string;
  description: string;
  category: string;
  brand: string;
  images: string[];
  price: string;
  stock: number;
  rating: string | number;
  numReviews: number;
  videos?: ProductVideo[];
};

// `locale`: the page's language (its URL, name and description)
export function productJsonLd(
  product: JsonLdProduct,
  locale: Locale = 'en'
): Json {
  const price = Number(product.price);
  // Shipping for this item alone (the bag adds it per order)
  const shipping = price > FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE;
  const url = absoluteUrl(localePath(locale, `/product/${product.slug}`));

  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    '@id': `${url}#product`,
    name: product.name,
    description: product.description,
    sku: product.id,
    url,
    image: product.images.map((src) => absoluteUrl(src)),
    category: product.category,
    brand: { '@type': 'Brand', name: product.brand },
    offers: {
      '@type': 'Offer',
      url,
      price: price.toFixed(2),
      priceCurrency: currencyConfig.code,
      availability:
        product.stock > 0
          ? 'https://schema.org/InStock'
          : 'https://schema.org/OutOfStock',
      itemCondition: 'https://schema.org/NewCondition',
      seller: { '@id': ORG_ID },
      shippingDetails: {
        '@type': 'OfferShippingDetails',
        shippingRate: {
          '@type': 'MonetaryAmount',
          value: shipping.toFixed(2),
          currency: currencyConfig.code,
        },
        shippingDestination: {
          '@type': 'DefinedRegion',
          addressCountry: siteConfig.country.code,
        },
      },
      hasMerchantReturnPolicy: returnPolicy,
    },
    // Gallery clips, so search can show them as product videos
    ...(!!product.videos?.length && {
      subjectOf: product.videos.map((video, i) =>
        productVideoJsonLd(product, video, i)
      ),
    }),
    ...(product.numReviews > 0 && {
      aggregateRating: {
        '@type': 'AggregateRating',
        ratingValue: Number(product.rating).toFixed(1),
        reviewCount: product.numReviews,
        bestRating: 5,
        worstRating: 1,
      },
    }),
  };
}

function productVideoJsonLd(
  product: JsonLdProduct,
  video: ProductVideo,
  i: number
): Json {
  return {
    '@type': 'VideoObject',
    name:
      product.videos!.length > 1 ? `${product.name} (${i + 1})` : product.name,
    description: product.description,
    thumbnailUrl: [absoluteUrl(video.poster)],
    contentUrl: absoluteUrl(video.url),
    uploadDate: video.uploadedAt,
    ...(video.duration > 0 && { duration: isoDuration(video.duration) }),
    ...(video.width &&
      video.height && { width: video.width, height: video.height }),
  };
}

// From the visible breadcrumb trail. Middle crumbs without a link are left
// out (schema.org needs a URL for every step but the current page).
export function breadcrumbJsonLd(
  items: { label: string; href?: string }[]
): Json | null {
  const steps = items.filter((item, i) => item.href || i === items.length - 1);
  if (steps.length < 2) return null;

  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: steps.map((item, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: item.label,
      ...(item.href && { item: absoluteUrl(item.href) }),
    })),
  };
}

// `lang` is the language the post is shown in: its Sinhala version lives at
// /si/blog/slug, an English post at /blog/slug
export function blogPostingJsonLd(post: {
  slug: string;
  title: string;
  excerpt: string;
  date: string;
  image: string;
  category: string;
  tags: string[];
  lang: Locale;
}): Json {
  const url = absoluteUrl(localePath(post.lang, `/blog/${post.slug}`));
  return {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    '@id': `${url}#post`,
    inLanguage: LOCALE_TAGS[post.lang],
    headline: post.title,
    description: post.excerpt,
    url,
    mainEntityOfPage: url,
    image: absoluteUrl(post.image),
    datePublished: post.date,
    articleSection: post.category,
    keywords: post.tags.join(', '),
    author: { '@id': ORG_ID },
    publisher: { '@id': ORG_ID },
  };
}

export function faqJsonLd(
  faqs: { q: string; text: string }[],
  locale: Locale = 'en'
): Json {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    inLanguage: LOCALE_TAGS[locale],
    mainEntity: faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.q,
      acceptedAnswer: { '@type': 'Answer', text: faq.text },
    })),
  };
}

// A category or the whole shop: the products listed on the page
export function itemListJsonLd(
  name: string,
  products: { name: string; slug: string }[],
  locale: Locale = 'en'
): Json {
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name,
    itemListElement: products.map((p, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: p.name,
      url: absoluteUrl(localePath(locale, `/product/${p.slug}`)),
    })),
  };
}
