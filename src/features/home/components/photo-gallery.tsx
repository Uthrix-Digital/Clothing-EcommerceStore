import Image from 'next/image';
import Link from 'next/link';
import { siteConfig } from '@/config/site';
import { GalleryPhotoView } from '@/features/banners/types';
import { cn } from '@/lib/utils';

// "Our approach to fashion design": a short statement over a staggered row
// of photos, from the Figma design. The photos are the admin's photoshoot
// gallery (/admin/banners/photoshoots); until one is live, `fallback` (the
// newest product photos, linking to their products) fills the row.
const PhotoGallery = ({
  photos,
  fallback,
}: {
  photos: GalleryPhotoView[];
  fallback: GalleryPhotoView[];
}) => {
  const shown = (photos.length > 0 ? photos : fallback).slice(0, 8);

  return (
    <section className='flex flex-col gap-12 overflow-hidden !pb-0 !pt-20 md:gap-24 md:!pt-32'>
      <div className='wrapper flex flex-col items-center gap-4 !py-0 text-center'>
        <h2 className='text-[26px] font-normal uppercase leading-[1.05] tracking-[0.01em] text-brand-ink [font-stretch:115%] md:text-5xl'>
          Our approach to fashion design
        </h2>
        <p className='max-w-2xl text-sm leading-relaxed tracking-[0.06em] text-brand-ink/80 md:text-base'>
          {'At '}
          {siteConfig.name}, we blend creativity with craftsmanship to make
          clothing that outlasts trends. Every piece is chosen for its fabric,
          fit and finish, so it looks as good on the hundredth wear as on the
          first.
        </p>
      </div>
      {shown.length > 0 && (
        <div className='wrapper !py-0'>
          <ul className='-mr-5 flex snap-x snap-mandatory gap-4 overflow-x-auto pb-4 [scrollbar-width:none] md:mr-0 md:grid md:grid-cols-4 md:gap-9 md:overflow-visible md:pb-0 [&::-webkit-scrollbar]:hidden'>
            {shown.map((photo, index) => {
              const image = (
                <Image
                  src={photo.image}
                  alt={photo.alt}
                  fill
                  sizes='(min-width: 1280px) 300px, (min-width: 768px) 25vw, 60vw'
                  className='object-cover transition-transform duration-700 ease-out motion-safe:hover:scale-[1.03]'
                />
              );
              const frame =
                'relative block aspect-[316/388] overflow-hidden border border-brand-line bg-brand-photo';

              return (
                <li
                  key={photo.id}
                  className={cn(
                    'w-[60%] shrink-0 snap-start sm:w-[40%] md:w-auto',
                    // Staggered like the design: every other photo sits lower
                    index % 2 === 1 && 'md:mt-[72px]',
                    index % 4 === 3 && 'md:mt-[104px]'
                  )}
                >
                  {photo.link ? (
                    <Link href={photo.link} className={frame}>
                      {image}
                    </Link>
                  ) : (
                    <div className={frame}>{image}</div>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </section>
  );
};

export default PhotoGallery;
