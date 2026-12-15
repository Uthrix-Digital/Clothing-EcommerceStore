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
import { insertHeroSlideSchema } from '@/features/banners/schemas';
import { heroSlideDefaultValues } from '@/features/banners/defaults';
import { HeroSlideInput } from '@/features/banners/types';
import {
  HERO_DESKTOP_SIZE,
  HERO_MOBILE_SIZE,
} from '@/features/banners/constants';
import {
  createHeroSlide,
  updateHeroSlide,
  uploadBannerImage,
} from '@/features/banners/actions';

const HeroSlideForm = ({
  slide,
}: {
  slide?: HeroSlideInput & { id: string };
}) => {
  const router = useRouter();
  const { toast } = useToast();
  const [isPending, startTransition] = useTransition();

  const form = useForm<HeroSlideInput>({
    resolver: zodResolver(insertHeroSlideSchema),
    defaultValues: slide
      ? { ...slide, link: slide.link ?? '' }
      : heroSlideDefaultValues,
  });

  const image = form.watch('image');
  const mobileImage = form.watch('mobileImage');

  // Text with English but no Sinhala yet (badge on the Sinhala card)
  const [title, titleSi] = form.watch(['title', 'titleSi']);

  const onSubmit = (values: HeroSlideInput) => {
    startTransition(async () => {
      const res = slide
        ? await updateHeroSlide({ ...values, id: slide.id })
        : await createHeroSlide(values);

      if (!res.success) {
        toast({ variant: 'destructive', description: res.message });
        return;
      }
      toast({ description: res.message });
      router.push('/admin/banners');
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
              <FormLabel>Desktop image</FormLabel>
              <FormDescription>
                Shown on tablets and larger. Upload {px(HERO_DESKTOP_SIZE)}. It
                is cropped to fill the frame, so keep text away from the edges.
              </FormDescription>
              {image ? (
                <ImagePreview
                  src={image}
                  label='desktop image'
                  className='aspect-[1920/600]'
                  onRemove={() =>
                    form.setValue('image', '', { shouldValidate: true })
                  }
                />
              ) : (
                <FormControl>
                  <div>
                    <ImageUpload
                      label='Upload desktop image'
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

        <FormField
          control={form.control}
          name='mobileImage'
          render={() => (
            <FormItem>
              <FormLabel>Mobile image (optional)</FormLabel>
              <FormDescription>
                Shown on phones. Upload {px(HERO_MOBILE_SIZE)}. Without one,
                phones show the desktop image as a short strip.
              </FormDescription>
              {mobileImage ? (
                <ImagePreview
                  src={mobileImage}
                  label='mobile image'
                  className='aspect-[4/3] max-w-xs'
                  onRemove={() => form.setValue('mobileImage', null)}
                />
              ) : (
                <div>
                  <ImageUpload
                    label='Upload mobile image'
                    upload={uploadBannerImage}
                    onUploaded={(url) => form.setValue('mobileImage', url)}
                  />
                </div>
              )}
              <FormMessage />
            </FormItem>
          )}
        />

        <div className='grid gap-5 md:grid-cols-2'>
          <FormField
            control={form.control}
            name='title'
            render={({ field }) => (
              <FormItem>
                <FormLabel>Title</FormLabel>
                <FormControl>
                  <Input
                    placeholder='e.g. Diaper week: up to 35% off'
                    {...field}
                  />
                </FormControl>
                <FormDescription>
                  Describes the image for screen readers; it is not printed on
                  the slide.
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
                    placeholder='/search?category=Toys'
                    {...field}
                    value={field.value ?? ''}
                  />
                </FormControl>
                <FormDescription>
                  Where the slide goes when clicked: a store path or a full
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
              title: [title, titleSi],
            }).length
          }
        >
          <FormField
            control={form.control}
            name='titleSi'
            render={({ field }) => (
              <FormItem>
                <FormLabel>Title in Sinhala (image alt text)</FormLabel>
                <FormControl>
                  <Input
                    lang='si'
                    placeholder='ස්ලයිඩයේ මාතෘකාව'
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
          {isPending ? 'Saving…' : slide ? 'Update slide' : 'Create slide'}
        </Button>
      </form>
    </Form>
  );
};

export default HeroSlideForm;
