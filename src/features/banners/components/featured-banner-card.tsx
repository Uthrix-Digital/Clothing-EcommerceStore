import Image from 'next/image';
import { Link } from '@/i18n/navigation';
import { cn } from '@/lib/utils';
import PillButton from '@/features/home/components/pill-button';
import { FeaturedBannerView } from '@/features/banners/types';

const frame =
  'group relative isolate flex h-[260px] items-center overflow-hidden border border-brand-line bg-brand-photo md:h-[360px]';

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
          className='object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]'
        />
        {/* Title on a pale block at the bottom left (CLOUD layout) */}
        <div className='absolute bottom-0 left-0 max-w-[80%] bg-[#F1F1EF]/95 px-5 py-4 md:px-7 md:py-5'>
          <p className='display-title text-xl md:text-[28px]'>{title}</p>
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
      <div className='relative ml-auto flex h-full w-[55%] flex-col justify-center gap-5 bg-[#F1F1EF]/92 px-5 md:w-[46%] md:gap-6 md:px-8'>
        <div className='flex flex-col gap-2'>
          <h3 className='display-title text-xl md:text-[28px]'>{title}</h3>
          {description && (
            <p className='text-sm leading-relaxed text-brand-body md:text-base'>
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
