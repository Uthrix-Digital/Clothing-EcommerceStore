'use client';

import { formatDate } from '@/lib/utils';
import { useEffect } from 'react';
import { Review } from '@/features/reviews/types';
import Link from 'next/link';
import { useState } from 'react';
import ReviewForm from '@/features/reviews/components/review-form';
import { getReviews } from '@/features/reviews/actions';
import { Calendar, User } from 'lucide-react';
import Rating from '@/features/products/components/rating';

const ReviewList = ({
  userId,
  productId,
  productSlug,
}: {
  userId: string;
  productId: string;
  productSlug: string;
}) => {
  const [reviews, setReviews] = useState<Review[]>([]);

  useEffect(() => {
    const loadReviews = async () => {
      const res = await getReviews({ productId });
      setReviews(res.data);
    };

    loadReviews();
  }, [productId]);

  // Reload reviews after created or updated
  const reload = async () => {
    const res = await getReviews({ productId });
    setReviews([...res.data]);
  };

  return (
    <div className='flex flex-col gap-6'>
      <div className='flex flex-wrap items-center justify-between gap-4'>
        {reviews.length === 0 ? (
          <p className='text-brand-gray'>
            No reviews yet. Be the first to share your thoughts!
          </p>
        ) : (
          <span />
        )}
        {userId ? (
          <ReviewForm
            userId={userId}
            productId={productId}
            onReviewSubmitted={reload}
          />
        ) : (
          <p className='text-brand-ink2'>
            Please{' '}
            <Link
              className='font-semibold text-brand-teal hover:underline'
              href={{
                pathname: '/sign-in',
                query: { callbackUrl: `/product/${productSlug}` },
              }}
            >
              sign in
            </Link>{' '}
            to write a review
          </p>
        )}
      </div>
      <ul className='flex flex-col gap-4'>
        {reviews.map((review) => (
          <li
            key={review.id}
            className='flex flex-col gap-3 rounded-2xl border border-brand-line bg-white px-6 py-5'
          >
            <div className='flex flex-wrap items-center justify-between gap-2'>
              <h3 className='font-bold text-brand-navy'>{review.title}</h3>
              <Rating value={review.rating} />
            </div>
            <p className='text-[15px] leading-relaxed text-brand-body'>
              {review.description}
            </p>
            <div className='flex flex-wrap gap-4 text-sm text-brand-gray'>
              <span className='flex items-center gap-1'>
                <User className='size-3.5' />
                {review.user ? review.user.name : 'Customer'}
              </span>
              <span className='flex items-center gap-1'>
                <Calendar className='size-3.5' />
                {formatDate(review.createdAt, {
                  dateStyle: 'medium',
                })}
              </span>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default ReviewList;
