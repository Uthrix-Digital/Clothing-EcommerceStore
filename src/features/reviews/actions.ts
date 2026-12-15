'use server';

import { TranslatableError } from '@/i18n/translatable-error';
import { localizedError } from '@/i18n/errors';
import { getTranslations } from 'next-intl/server';
import { z } from 'zod';
import {
  insertReviewSchema,
  updateReviewSchema,
} from '@/features/reviews/schemas';
import { syncProductRating } from '@/features/reviews/service';
import { formatError } from '@/lib/utils';
import { getSession, requireAdmin, requireUser } from '@/lib/auth/guards';
import { prisma } from '@/lib/db/prisma';
import { revalidatePath, updateTag } from 'next/cache';
import { FEATURED_REVIEWS_CACHE_TAG } from '@/features/reviews/constants';

// Create & Update Reviews
export async function createUpdateReview(
  data: z.infer<typeof insertReviewSchema>
) {
  const { userId } = await requireUser();

  try {
    // Validate and store the review. userId always comes from the session,
    // never from the client.
    const review = insertReviewSchema.parse({ ...data, userId });

    // Get product that is being reviewed
    const product = await prisma.product.findFirst({
      where: { id: review.productId },
    });

    if (!product) throw new TranslatableError('reviews.productNotFound');

    // Check if user already reviewed
    const reviewExists = await prisma.review.findFirst({
      where: {
        productId: review.productId,
        userId: review.userId,
      },
    });

    await prisma.$transaction(async (tx) => {
      if (reviewExists) {
        // Update review
        await tx.review.update({
          where: { id: reviewExists.id },
          data: {
            title: review.title,
            description: review.description,
            rating: review.rating,
          },
        });
      } else {
        // Create review
        await tx.review.create({ data: review });
      }

      await syncProductRating(tx, review.productId);
    });

    revalidatePath(`/product/${product.slug}`);
    revalidatePath('/admin/reviews');
    // A featured review's new words show on the home page
    if (reviewExists?.isFeatured) {
      updateTag(FEATURED_REVIEWS_CACHE_TAG);
      revalidatePath('/');
    }

    const t = await getTranslations('reviews');
    return { success: true, message: t('saved') };
  } catch (error) {
    return { success: false, message: await localizedError(error) };
  }
}

// Get all reviews for a product
export async function getReviews({ productId }: { productId: string }) {
  const data = await prisma.review.findMany({
    where: {
      productId: productId,
    },
    include: {
      user: {
        select: {
          name: true,
        },
      },
    },
    orderBy: {
      createdAt: 'desc',
    },
  });

  return { data };
}

// Get a review written by the current user
export async function getReviewByProductId({
  productId,
}: {
  productId: string;
}) {
  const session = await getSession();
  const userId = session?.user?.id;

  // Signed-out visitors simply have no review yet
  if (!userId) return null;

  return await prisma.review.findFirst({
    where: { productId, userId },
  });
}

// ----- Admin -----

// Refresh admin and the storefront pages that show a review
function revalidateReviewPages(productSlug: string, id?: string) {
  updateTag(FEATURED_REVIEWS_CACHE_TAG);
  revalidatePath('/admin/reviews');
  if (id) revalidatePath(`/admin/reviews/${id}`);
  revalidatePath('/');
  revalidatePath(`/product/${productSlug}`);
}

// Edit a review's text and how it shows on the home page
export async function updateReview(data: z.input<typeof updateReviewSchema>) {
  await requireAdmin();

  try {
    const { id, ...review } = updateReviewSchema.parse(data);

    const updated = await prisma.review.update({
      where: { id },
      data: review,
      select: { product: { select: { slug: true } } },
    });

    revalidateReviewPages(updated.product.slug, id);
    return { success: true, message: 'Review updated' };
  } catch (error) {
    // English (the admin has no locale); turns the schema's message keys
    // into words
    return { success: false, message: await localizedError(error) };
  }
}

// Show or hide a review in the home page carousel straight from the list
export async function setReviewFeatured(id: string, isFeatured: boolean) {
  await requireAdmin();

  try {
    const updated = await prisma.review.update({
      where: { id: z.string().uuid('Invalid review').parse(id) },
      data: { isFeatured },
      select: { product: { select: { slug: true } } },
    });

    revalidateReviewPages(updated.product.slug, id);
    return {
      success: true,
      message: isFeatured
        ? 'Review now shows on the home page'
        : 'Review removed from the home page',
    };
  } catch (error) {
    return { success: false, message: formatError(error) };
  }
}

// Remove a review (spam, abuse). The product's rating is recalculated.
export async function deleteReview(id: string) {
  await requireAdmin();

  try {
    const review = await prisma.review.findFirst({
      where: { id: z.string().uuid('Invalid review').parse(id) },
      select: { productId: true, product: { select: { slug: true } } },
    });
    if (!review) throw new Error('Review not found');

    await prisma.$transaction(async (tx) => {
      await tx.review.delete({ where: { id } });
      await syncProductRating(tx, review.productId);
    });

    revalidateReviewPages(review.product.slug);
    return { success: true, message: 'Review deleted' };
  } catch (error) {
    return { success: false, message: formatError(error) };
  }
}
