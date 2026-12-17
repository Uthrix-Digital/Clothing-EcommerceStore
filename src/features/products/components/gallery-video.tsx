'use client';

import { useTranslations } from 'next-intl';
import { useEffect, useRef, useState } from 'react';
import { Pause, Play, Volume2, VolumeX } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { ProductVideo } from '@/features/products/videos';

const REDUCED_MOTION = '(prefers-reduced-motion: reduce)';

const controlClass =
  'flex size-9 items-center justify-center rounded-full border border-brand-line bg-white/90 text-brand-navy shadow-sm transition-colors hover:border-brand-teal hover:text-brand-teal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring';

// A product clip in the gallery: plays muted on a loop while its slide is
// showing and pauses when it isn't. Nothing loads until the slide is first
// shown (the cover frame stands in), so clips never slow the page down.
// Visitors who ask for reduced motion start on the cover and press play.
const GalleryVideo = ({
  video,
  label,
  active,
  className,
}: {
  video: ProductVideo;
  label: string;
  active: boolean;
  className?: string;
}) => {
  const t = useTranslations('product');
  const ref = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(true);
  // Becomes true the first time the slide shows; until then preload nothing
  const [seen, setSeen] = useState(active);
  if (active && !seen) setSeen(true);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (active && !window.matchMedia(REDUCED_MOTION).matches) {
      // Autoplay can be refused (data saver, low power): the play button
      // stays on screen then
      el.play().catch(() => {});
    } else {
      el.pause();
    }
  }, [active]);

  const toggle = () => {
    const el = ref.current;
    if (!el) return;
    if (el.paused) el.play().catch(() => {});
    else el.pause();
  };

  return (
    <div className={cn('relative size-full', className)}>
      <video
        ref={ref}
        src={video.url}
        poster={video.poster}
        aria-label={label}
        width={video.width}
        height={video.height}
        muted={muted}
        loop
        playsInline
        disablePictureInPicture
        preload={seen ? 'auto' : 'none'}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onClick={toggle}
        className='size-full cursor-pointer object-cover'
      />
      {!playing && (
        <button
          type='button'
          onClick={toggle}
          aria-label={t('playVideo')}
          className='absolute left-1/2 top-1/2 flex size-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-brand-teal shadow-lg transition-transform hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring'
        >
          <Play className='ml-1 size-7 fill-current' />
        </button>
      )}
      <div className='absolute bottom-3 right-3 flex gap-2 md:bottom-5 md:right-5'>
        {playing && (
          <button
            type='button'
            onClick={toggle}
            aria-label={t('pauseVideo')}
            className={controlClass}
          >
            <Pause className='size-4 fill-current' />
          </button>
        )}
        <button
          type='button'
          onClick={() => setMuted((m) => !m)}
          aria-label={muted ? t('soundOn') : t('soundOff')}
          aria-pressed={!muted}
          className={controlClass}
        >
          {muted ? (
            <VolumeX className='size-4' />
          ) : (
            <Volume2 className='size-4' />
          )}
        </button>
      </div>
    </div>
  );
};

export default GalleryVideo;
