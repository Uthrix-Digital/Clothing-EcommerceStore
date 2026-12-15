import Image from 'next/image';
import { Link } from '@/i18n/navigation';
import { cn } from '@/lib/utils';
import PillButton from '@/features/home/components/pill-button';
import { FeaturedBannerView } from '@/features/banners/types';

const frame =
  'group relative isolate flex h-[240px] items-center overflow-hidden rounded-[20px] md:h-[300px] md:rounded-[24px]';

// One promo banner on the home page. Also used as the live preview in the
// admin form, so keep it free of server-only code.
const FeaturedBannerCard = ({
  banner,
  eager = false,
}: {
  banner: FeaturedBannerView;
  eager?: boolean;
}) => {
  const { title, description, image, layout, buttonLabel, link } = banner;

  if (layout === 'CLOUD') {
    const content = (
      <>
        <Image
          src={image}
          alt={title}
          fill
          preload={eager}
          sizes='(min-width: 1024px) 50vw, 100vw'
          className='object-cover transition-transform duration-500 group-hover:scale-105'
        />
        {/* The cloud is decoration: a CSS background, not an <img> */}
        <div className='relative flex h-[150px] w-[280px] items-center justify-center bg-[url(/images/home/banner-joy-cloud.svg)] bg-[length:100%_100%] bg-no-repeat md:h-[178px] md:w-[331px]'>
          <p className='relative w-[216px] text-center text-[28px] font-bold leading-[1.25] text-brand-navy md:text-[32px]'>
            {title}
          </p>
        </div>
      </>
    );

    return link ? (
      <Link href={link} className={cn(frame, 'justify-center')}>
        {content}
      </Link>
    ) : (
      <div className={cn(frame, 'justify-center')}>{content}</div>
    );
  }

  return (
    <div className={frame}>
      <Image
        src={image}
        alt={title}
        fill
        preload={eager}
        sizes='(min-width: 1024px) 50vw, 100vw'
        className='object-cover object-[left_70%]'
      />
      <div className='relative ml-auto mr-4 flex w-[55%] flex-col gap-5 md:mr-8 md:w-[320px] md:gap-6'>
        <div className='flex flex-col gap-2'>
          <h3 className='text-2xl font-bold leading-tight text-brand-navy md:text-[32px]'>
            {title}
          </h3>
          {description && (
            <p className='text-sm font-medium leading-relaxed text-brand-body md:text-base'>
              {description}
            </p>
          )}
        </div>
        {link && buttonLabel && (
          <PillButton href={link} className='w-fit'>
            {buttonLabel}
          </PillButton>
        )}
      </div>
    </div>
  );
};

export default FeaturedBannerCard;
