'use client';

import { useRef, useState } from 'react';
import Image from 'next/image';
import { UseFormReturn, useWatch } from 'react-hook-form';
import { z } from 'zod';
import { ArrowLeft, ArrowRight, Film, Loader2, Play, X } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { insertProductSchema } from '@/features/products/schemas';
import {
  confirmProductVideoUpload,
  createProductVideoUpload,
  uploadProductImage,
} from '@/features/products/actions';
import {
  clockDuration,
  MAX_VIDEOS,
  ProductVideo,
  VIDEO_MAX_BYTES,
  VIDEO_MAX_SECONDS,
  VIDEO_TYPES,
} from '@/features/products/videos';
import {
  readVideo,
  sendToStorage,
} from '@/features/products/components/admin/video-file';

type Form = UseFormReturn<z.infer<typeof insertProductSchema>>;

const MAX_MB = VIDEO_MAX_BYTES / 1024 / 1024;

// Uploads one clip: checks it plays and fits the limits, grabs a cover
// frame, sends the file straight to storage (too big for a server action),
// has the server check it, then uploads the cover. Returns the clip to add.
async function uploadVideo(
  file: File,
  onProgress: (fraction: number) => void
): Promise<ProductVideo> {
  if (!(file.type in VIDEO_TYPES)) {
    throw new Error(
      'Videos must be MP4 or WebM. iPhone videos: share or export as MP4.'
    );
  }
  if (file.size > VIDEO_MAX_BYTES) {
    throw new Error(
      `Videos must be ${MAX_MB} MB or smaller. Trim it or export at 720p.`
    );
  }

  const details = await readVideo(file);
  if (details.duration > VIDEO_MAX_SECONDS + 0.5) {
    throw new Error(
      `Keep clips under ${VIDEO_MAX_SECONDS} seconds (this one is ${clockDuration(details.duration)}).`
    );
  }

  const signed = await createProductVideoUpload({
    contentType: file.type,
    size: file.size,
  });
  if (!signed.success || !signed.upload || !signed.url) {
    throw new Error(signed.message);
  }
  await sendToStorage(file, signed.upload, onProgress);

  const checked = await confirmProductVideoUpload(signed.url);
  if (!checked.success) throw new Error(checked.message);

  const cover = new FormData();
  cover.append('file', details.poster);
  const poster = await uploadProductImage(cover);
  if (!poster.success || !poster.url) throw new Error(poster.message);

  return {
    url: signed.url,
    poster: poster.url,
    duration: Math.min(Math.round(details.duration), VIDEO_MAX_SECONDS),
    width: details.width,
    height: details.height,
    uploadedAt: new Date().toISOString(),
  };
}

// The Videos card on the product form: short clips shown in the store
// gallery after the first photo. Optional. Removing a clip changes the form
// only; its files are deleted when the product is saved.
const ProductVideosField = ({ form }: { form: Form }) => {
  const videos = useWatch({ control: form.control, name: 'videos' }) ?? [];
  const inputRef = useRef<HTMLInputElement>(null);
  const [progress, setProgress] = useState<number | null>(null);
  const { toast } = useToast();
  const uploading = progress !== null;
  const error = form.formState.errors.videos;

  const setVideos = (next: ProductVideo[]) =>
    form.setValue('videos', next, { shouldValidate: true, shouldDirty: true });

  const move = (from: number, to: number) => {
    const next = [...videos];
    [next[from], next[to]] = [next[to], next[from]];
    setVideos(next);
  };

  const handleChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    setProgress(0);
    try {
      const video = await uploadVideo(file, setProgress);
      setVideos([...(form.getValues('videos') ?? []), video]);
    } catch (e) {
      toast({
        variant: 'destructive',
        description: e instanceof Error ? e.message : 'Upload failed',
      });
    } finally {
      setProgress(null);
    }
  };

  return (
    <div className='w-full space-y-2'>
      <p className='text-sm font-medium'>Videos (optional)</p>
      <Card>
        <CardContent className='mt-2 space-y-3'>
          <p className='text-xs text-muted-foreground'>
            Short clips show in the store gallery after the first photo, playing
            muted on a loop. Up to {MAX_VIDEOS} clips, each MP4 (or WebM), under{' '}
            {VIDEO_MAX_SECONDS} seconds and {MAX_MB} MB. 10 to 20 seconds at
            720p loads fastest on phones. The cover is taken from the start of
            the clip.
          </p>
          <div className='flex flex-wrap items-center gap-3'>
            {videos.map((video, index) => (
              <div key={video.url} className='flex flex-col items-center gap-1'>
                <div className='relative'>
                  <a
                    href={video.url}
                    target='_blank'
                    rel='noopener noreferrer'
                    title='Open the clip in a new tab'
                    className='relative block size-20 overflow-hidden rounded-sm bg-muted'
                  >
                    <Image
                      src={video.poster}
                      alt={`Video ${index + 1} cover`}
                      fill
                      sizes='80px'
                      className='object-cover'
                    />
                    <span className='absolute inset-0 flex-center bg-black/20 text-white'>
                      <Play className='size-5 fill-current' />
                    </span>
                    <span className='absolute bottom-1 right-1 rounded bg-black/70 px-1 text-[10px] font-semibold text-white'>
                      {clockDuration(video.duration)}
                    </span>
                  </a>
                  <button
                    type='button'
                    aria-label={`Remove video ${index + 1}`}
                    title={`Remove video ${index + 1}`}
                    onClick={() =>
                      setVideos(videos.filter((v) => v.url !== video.url))
                    }
                    className='absolute -top-2 -right-2 flex-center size-6 rounded-full bg-destructive text-destructive-foreground shadow hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring'
                  >
                    <X className='size-3.5' />
                  </button>
                </div>
                {videos.length > 1 && (
                  <div className='flex gap-1'>
                    <Button
                      type='button'
                      variant='ghost'
                      size='icon'
                      className='size-6'
                      aria-label={`Move video ${index + 1} earlier`}
                      disabled={index === 0}
                      onClick={() => move(index, index - 1)}
                    >
                      <ArrowLeft className='size-3.5' />
                    </Button>
                    <Button
                      type='button'
                      variant='ghost'
                      size='icon'
                      className='size-6'
                      aria-label={`Move video ${index + 1} later`}
                      disabled={index === videos.length - 1}
                      onClick={() => move(index, index + 1)}
                    >
                      <ArrowRight className='size-3.5' />
                    </Button>
                  </div>
                )}
              </div>
            ))}
            {videos.length < MAX_VIDEOS && (
              <>
                <input
                  ref={inputRef}
                  type='file'
                  accept={Object.keys(VIDEO_TYPES).join(',')}
                  className='hidden'
                  onChange={handleChange}
                />
                <Button
                  type='button'
                  variant='outline'
                  disabled={uploading}
                  onClick={() => inputRef.current?.click()}
                >
                  {uploading ? (
                    <Loader2 className='size-4 animate-spin' />
                  ) : (
                    <Film className='size-4' />
                  )}
                  {uploading
                    ? `Uploading… ${Math.round(progress * 100)}%`
                    : 'Upload video'}
                </Button>
              </>
            )}
          </div>
          {error && (
            <p role='alert' className='text-sm font-medium text-destructive'>
              {error.message ?? error.root?.message ?? 'Check the videos'}
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default ProductVideosField;
