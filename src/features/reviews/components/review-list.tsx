'use client';

import { localePath } from '@/i18n/locales';
import { useFormatter, useLocale, useTranslations } from 'next-intl';
import { useEffect } from 'react';
import { Review } from '@/features/reviews/types';
import { Link } from '@/i18n/navigation';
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
  const t = useTranslations('reviews');
  const format = useFormatter();
  const locale = useLocale();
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
          <p className='text-brand-gray'>{t('empty')}</p>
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
            {t.rich('signInToReview', {
              link: (chunks) => (
                <Link
                  className='font-semibold text-brand-teal hover:underline'
                  href={{
                    pathname: '/sign-in',
                    query: {
                      callbackUrl: localePath(
                        locale,
                        `/product/${productSlug}`
                      ),
                    },
                  }}
                >
                  {chunks}
                </Link>
              ),
            })}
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
                {review.user ? review.user.name : t('anonymous')}
              </span>
              <span className='flex items-center gap-1'>
                <Calendar className='size-3.5' />
                {format.dateTime(new Date(review.createdAt), {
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
