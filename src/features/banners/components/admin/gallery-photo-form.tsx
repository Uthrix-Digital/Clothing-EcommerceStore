'use client';

import { missingSinhala } from '@/i18n/localized';
import { SinhalaCard } from '@/components/admin/sinhala-card';
import { useRouter } from 'next/navigation';
import { useTransition } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useToast } from '@/hooks/use-toast';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import ImageUpload from '@/features/products/components/image-upload';
import ImagePreview, {
  px,
} from '@/features/banners/components/admin/image-preview';
import { insertGalleryPhotoSchema } from '@/features/banners/schemas';
import { galleryPhotoDefaultValues } from '@/features/banners/defaults';
import { GalleryPhotoInput } from '@/features/banners/types';
import { GALLERY_PHOTO_SIZE } from '@/features/banners/constants';
import {
  createGalleryPhoto,
  updateGalleryPhoto,
  uploadBannerImage,
} from '@/features/banners/actions';

const GalleryPhotoForm = ({
  photo,
}: {
  photo?: GalleryPhotoInput & { id: string };
}) => {
  const router = useRouter();
  const { toast } = useToast();
  const [isPending, startTransition] = useTransition();

  const form = useForm<GalleryPhotoInput>({
    resolver: zodResolver(insertGalleryPhotoSchema),
    defaultValues: photo
      ? { ...photo, link: photo.link ?? '' }
      : galleryPhotoDefaultValues,
  });

  const image = form.watch('image');

  // Text with English but no Sinhala yet (badge on the Sinhala card)
  const [alt, altSi] = form.watch(['alt', 'altSi']);

  const onSubmit = (values: GalleryPhotoInput) => {
    startTransition(async () => {
      const res = photo
        ? await updateGalleryPhoto({ ...values, id: photo.id })
        : await createGalleryPhoto(values);

      if (!res.success) {
        toast({ variant: 'destructive', description: res.message });
        return;
      }
      toast({ description: res.message });
      router.push('/admin/banners/photoshoots');
    });
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className='space-y-8'>
        <FormField
          control={form.control}
          name='image'
          render={() => (
            <FormItem>
              <FormLabel>Photo</FormLabel>
              <FormDescription>
                Square tile, 4 across on desktop and 2 on phones. Upload{' '}
                {px(GALLERY_PHOTO_SIZE)}; other shapes are cropped to a square
                from the centre.
              </FormDescription>
              {image ? (
                <ImagePreview
                  src={image}
                  label='photo'
                  className='aspect-square max-w-xs'
                  onRemove={() =>
                    form.setValue('image', '', { shouldValidate: true })
                  }
                />
              ) : (
                <FormControl>
                  <div>
                    <ImageUpload
                      label='Upload photo'
                      upload={uploadBannerImage}
                      onUploaded={(url) =>
                        form.setValue('image', url, { shouldValidate: true })
                      }
                    />
                  </div>
                </FormControl>
              )}
              <FormMessage />
            </FormItem>
          )}
        />

        <div className='grid gap-5 md:grid-cols-2'>
          <FormField
            control={form.control}
            name='alt'
            render={({ field }) => (
              <FormItem>
                <FormLabel>Description</FormLabel>
                <FormControl>
                  <Input
                    placeholder='e.g. Girl building with blocks'
                    {...field}
                  />
                </FormControl>
                <FormDescription>
                  Describes the photo for screen readers and search engines; it
                  is not printed on the page.
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name='link'
            render={({ field }) => (
              <FormItem>
                <FormLabel>Link (optional)</FormLabel>
                <FormControl>
                  <Input
                    placeholder='/product/wooden-blocks'
                    {...field}
                    value={field.value ?? ''}
                  />
                </FormControl>
                <FormDescription>
                  Where the photo goes when clicked: a store path or a full
                  https:// URL.
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name='position'
            render={({ field }) => (
              <FormItem>
                <FormLabel>Position</FormLabel>
                <FormControl>
                  <Input
                    type='number'
                    min={0}
                    step={1}
                    {...field}
                    value={String(field.value ?? '')}
                  />
                </FormControl>
                <FormDescription>Lower numbers show first.</FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name='isActive'
            render={({ field }) => (
              <FormItem className='flex flex-row items-center gap-2 space-y-0 self-center'>
                <FormControl>
                  <Checkbox
                    checked={field.value}
                    onCheckedChange={(checked) =>
                      field.onChange(checked === true)
                    }
                  />
                </FormControl>
                <FormLabel>Show on the home page</FormLabel>
              </FormItem>
            )}
          />
        </div>

        <SinhalaCard
          missing={
            missingSinhala({
              alt: [alt, altSi],
            }).length
          }
        >
          <FormField
            control={form.control}
            name='altSi'
            render={({ field }) => (
              <FormItem>
                <FormLabel>Photo description in Sinhala</FormLabel>
                <FormControl>
                  <Input
                    lang='si'
                    placeholder='ඡායාරූපයේ විස්තරය'
                    {...field}
                    value={field.value ?? ''}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </SinhalaCard>

        <Button type='submit' size='lg' disabled={isPending} className='w-full'>
          {isPending ? 'Saving…' : photo ? 'Update photo' : 'Add photo'}
        </Button>
      </form>
    </Form>
  );
};

export default GalleryPhotoForm;
