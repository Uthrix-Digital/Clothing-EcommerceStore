import 'server-only';

import { localized, localizedOptional } from '@/i18n/localized';
import { getLocale } from 'next-intl/server';
import { unstable_cache } from 'next/cache';
import { z } from 'zod';
import { prisma } from '@/lib/db/prisma';
import { convertToPlainObject } from '@/lib/utils';
import {
  BANNERS_CACHE_SECONDS,
  BANNERS_CACHE_TAG,
} from '@/features/banners/constants';

// The home page's banner reads, cached across requests (BANNERS_CACHE_TAG):
// the home page then costs no database round trip for them until an admin
// changes a banner. Admin reads are never cached.
const cached = <R>(fn: () => Promise<R>, key: string) =>
  // v2: rows carry their Sinhala text
  unstable_cache(fn, ['banners-v2', key], {
    tags: [BANNERS_CACHE_TAG],
    revalidate: BANNERS_CACHE_SECONDS,
  });

const slideOrder = [
  { position: 'asc' as const },
  { createdAt: 'asc' as const },
];

// Slides shown in the home page hero carousel
const getCachedHeroSlides = cached(async () => {
  const data = await prisma.heroSlide.findMany({
    where: { isActive: true },
    orderBy: slideOrder,
    select: {
      id: true,
      title: true,
      titleSi: true,
      image: true,
      mobileImage: true,
      link: true,
    },
  });

  return convertToPlainObject(data);
}, 'getActiveHeroSlides');

// The banner reads below cache both languages' text in one entry and pick
// the shopper's language per request
export async function getActiveHeroSlides() {
  const [slides, locale] = await Promise.all([
    getCachedHeroSlides(),
    getLocale(),
  ]);
  return slides.map(({ titleSi, ...slide }) => ({
    ...slide,
    title: localized(locale, slide.title, titleSi),
  }));
}

// Every slide, for /admin/banners
export async function getAllHeroSlides() {
  const data = await prisma.heroSlide.findMany({ orderBy: slideOrder });
  return convertToPlainObject(data);
}

export async function getHeroSlideById(id: string) {
  // A malformed id would make Postgres reject the uuid cast
  if (!z.string().uuid().safeParse(id).success) return null;

  const data = await prisma.heroSlide.findFirst({ where: { id } });
  return data ? convertToPlainObject(data) : null;
}

// Photos in the home page "Recent photoshoots" gallery
const getCachedGalleryPhotos = cached(async () => {
  const data = await prisma.galleryPhoto.findMany({
    where: { isActive: true },
    orderBy: slideOrder,
    select: { id: true, image: true, alt: true, altSi: true, link: true },
  });

  return convertToPlainObject(data);
}, 'getActiveGalleryPhotos');

export async function getActiveGalleryPhotos() {
  const [photos, locale] = await Promise.all([
    getCachedGalleryPhotos(),
    getLocale(),
  ]);
  return photos.map(({ altSi, ...photo }) => ({
    ...photo,
    alt: localized(locale, photo.alt, altSi),
  }));
}

// Every photo, for /admin/banners/photoshoots
export async function getAllGalleryPhotos() {
  const data = await prisma.galleryPhoto.findMany({ orderBy: slideOrder });
  return convertToPlainObject(data);
}

export async function getGalleryPhotoById(id: string) {
  if (!z.string().uuid().safeParse(id).success) return null;

  const data = await prisma.galleryPhoto.findFirst({ where: { id } });
  return data ? convertToPlainObject(data) : null;
}

// Promo banners on the home page, under "Top picks"
const getCachedFeaturedBanners = cached(async () => {
  const data = await prisma.featuredBanner.findMany({
    where: { isActive: true },
    orderBy: slideOrder,
    select: {
      id: true,
      title: true,
      titleSi: true,
      description: true,
      descriptionSi: true,
      image: true,
      layout: true,
      buttonLabel: true,
      buttonLabelSi: true,
      link: true,
    },
  });

  return convertToPlainObject(data);
}, 'getActiveFeaturedBanners');

export async function getActiveFeaturedBanners() {
  const [banners, locale] = await Promise.all([
    getCachedFeaturedBanners(),
    getLocale(),
  ]);
  return banners.map(
    ({ titleSi, descriptionSi, buttonLabelSi, ...banner }) => ({
      ...banner,
      title: localized(locale, banner.title, titleSi),
      description: localizedOptional(
        locale,
        banner.description,
        descriptionSi
      ),
      buttonLabel: localizedOptional(
        locale,
        banner.buttonLabel,
        buttonLabelSi
      ),
    })
  );
}

// Every featured banner, for /admin/banners/featured
export async function getAllFeaturedBanners() {
  const data = await prisma.featuredBanner.findMany({ orderBy: slideOrder });
  return convertToPlainObject(data);
}

export async function getFeaturedBannerById(id: string) {
  if (!z.string().uuid().safeParse(id).success) return null;

  const data = await prisma.featuredBanner.findFirst({ where: { id } });
  return data ? convertToPlainObject(data) : null;
}
