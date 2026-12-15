import { useTranslations } from 'next-intl';
import Image from 'next/image';
import { Link } from '@/i18n/navigation';
import SectionHeading from '@/features/home/components/section-heading';
import { GalleryPhotoView } from '@/features/banners/types';

type Photo = GalleryPhotoView & { objectPosition?: string };

type DefaultPhotoKey = `gallery.photo${1 | 2 | 3 | 4}`;

// Shown until an admin makes a photo live (/admin/banners/photoshoots).
// `alt` holds a home.* message key.
const DEFAULT_PHOTOS: Photo[] = [
  {
    id: 'photo-1',
    image: '/images/home/photo-1.jpg',
    alt: 'gallery.photo1',
    link: null,
  },
  {
    id: 'photo-2',
    image: '/images/home/photo-2.jpg',
    alt: 'gallery.photo2',
    link: null,
  },
  {
    id: 'photo-3',
    image: '/images/home/photo-3.jpg',
    alt: 'gallery.photo3',
    link: null,
  },
  {
    id: 'photo-4',
    image: '/images/home/photo-4.jpg',
    alt: 'gallery.photo4',
    link: null,
    objectPosition: '79% center',
  },
];

const PhotoGallery = ({ photos }: { photos: GalleryPhotoView[] }) => {
  const t = useTranslations('home');
  const shown: Photo[] =
    photos.length > 0
      ? photos
      : DEFAULT_PHOTOS.map((photo) => ({
          ...photo,
          alt: t(photo.alt as DefaultPhotoKey),
        }));

  return (
    <section className='wrapper flex flex-col gap-10 !pb-0 !pt-16 md:gap-12 md:!pt-24'>
      <SectionHeading
        title={t('gallery.title')}
        subtitle={t('gallery.subtitle')}
      />
      <div className='grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-5'>
        {shown.map((photo) => {
          const image = (
            <Image
              src={photo.image}
              alt={photo.alt}
              fill
              sizes='(min-width: 1280px) 290px, (min-width: 768px) 25vw, 50vw'
              className='object-cover transition-transform duration-500 hover:scale-105'
              style={{ objectPosition: photo.objectPosition ?? 'center' }}
            />
          );

          return photo.link ? (
            <Link
              key={photo.id}
              href={photo.link}
              className='relative block aspect-square overflow-hidden rounded-2xl'
            >
              {image}
            </Link>
          ) : (
            <div
              key={photo.id}
              className='relative aspect-square overflow-hidden rounded-2xl'
            >
              {image}
            </div>
          );
        })}
      </div>
    </section>
  );
};

export default PhotoGallery;
