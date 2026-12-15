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
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import ImageUpload from '@/features/products/components/image-upload';
import ImagePreview, {
  px,
} from '@/features/banners/components/admin/image-preview';
import FeaturedBannerCard from '@/features/banners/components/featured-banner-card';
import {
  FEATURED_BANNER_LAYOUTS,
  insertFeaturedBannerSchema,
} from '@/features/banners/schemas';
import { featuredBannerDefaultValues } from '@/features/banners/defaults';
import { FeaturedBannerInput } from '@/features/banners/types';
import {
  FEATURED_BANNER_LAYOUT_LABELS,
  FEATURED_BANNER_SIZE,
} from '@/features/banners/constants';
import {
  createFeaturedBanner,
  updateFeaturedBanner,
  uploadBannerImage,
} from '@/features/banners/actions';

const FeaturedBannerForm = ({
  banner,
}: {
  banner?: FeaturedBannerInput & { id: string };
}) => {
  const router = useRouter();
  const { toast } = useToast();
  const [isPending, startTransition] = useTransition();

  const form = useForm<FeaturedBannerInput>({
    resolver: zodResolver(insertFeaturedBannerSchema),
    defaultValues: banner
      ? {
          ...banner,
          description: banner.description ?? '',
          buttonLabel: banner.buttonLabel ?? '',
          link: banner.link ?? '',
        }
      : featuredBannerDefaultValues,
  });

  const values = form.watch();
  const isCloud = values.layout === 'CLOUD';

  // Text with English but no Sinhala yet (badge on the Sinhala card)
  const [
    title,
    titleSi,
    description,
    descriptionSi,
    buttonLabel,
    buttonLabelSi,
  ] = form.watch([
    'title',
    'titleSi',
    'description',
    'descriptionSi',
    'buttonLabel',
    'buttonLabelSi',
  ]);

  const onSubmit = (data: FeaturedBannerInput) => {
    startTransition(async () => {
      const res = banner
        ? await updateFeaturedBanner({ ...data, id: banner.id })
        : await createFeaturedBanner(data);

      if (!res.success) {
        toast({ variant: 'destructive', description: res.message });
        return;
      }
      toast({ description: res.message });
      router.push('/admin/banners/featured');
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
              <FormLabel>Background image</FormLabel>
              <FormDescription>
                Upload {px(FEATURED_BANNER_SIZE)}.{' '}
                {isCloud
                  ? 'The title sits in a white cloud in the middle.'
                  : 'The text sits on the right, so keep that side plain and put the subject on the left.'}
              </FormDescription>
              {values.image ? (
                <ImagePreview
                  src={values.image}
                  label='background image'
                  className='aspect-[1180/676] max-w-md'
                  onRemove={() =>
                    form.setValue('image', '', { shouldValidate: true })
                  }
                />
              ) : (
                <FormControl>
                  <div>
                    <ImageUpload
                      label='Upload image'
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
          name='layout'
          render={({ field }) => (
            <FormItem>
              <FormLabel>Layout</FormLabel>
              <FormControl>
                <RadioGroup
                  value={field.value}
                  onValueChange={field.onChange}
                  className='flex flex-col gap-2 md:flex-row md:gap-6'
                >
                  {FEATURED_BANNER_LAYOUTS.map((layout) => (
                    <FormItem
                      key={layout}
                      className='flex items-center gap-2 space-y-0'
                    >
                      <FormControl>
                        <RadioGroupItem value={layout} />
                      </FormControl>
                      <FormLabel className='font-normal'>
                        {FEATURED_BANNER_LAYOUT_LABELS[layout]}
                      </FormLabel>
                    </FormItem>
                  ))}
                </RadioGroup>
              </FormControl>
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
                  <Input placeholder='e.g. Eco - Friendly Toys' {...field} />
                </FormControl>
                <FormDescription>
                  Keep it short: about 25 characters fit.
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
                  {isCloud
                    ? 'Where the banner goes when clicked'
                    : 'Where the button goes'}
                  : a store path or a full https:// URL.
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />
          {!isCloud && (
            <>
              <FormField
                control={form.control}
                name='description'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Description (optional)</FormLabel>
                    <FormControl>
                      <Textarea
                        rows={3}
                        placeholder='Natural, sustainable toys…'
                        {...field}
                        value={field.value ?? ''}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name='buttonLabel'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Button text (optional)</FormLabel>
                    <FormControl>
                      <Input
                        placeholder='Shop now'
                        {...field}
                        value={field.value ?? ''}
                      />
                    </FormControl>
                    <FormDescription>
                      The button shows only when there is a link too.
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </>
          )}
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
                <FormDescription>
                  Lower numbers show first. Two banners sit side by side on
                  desktop.
                </FormDescription>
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

        {values.image && (
          <div className='space-y-2'>
            <p className='text-sm font-medium'>Preview</p>
            {/* Clicks in the preview would leave the form */}
            <div className='pointer-events-none max-w-[590px]'>
              <FeaturedBannerCard
                banner={{
                  id: 'preview',
                  title: values.title || 'Title',
                  description: values.description || null,
                  image: values.image,
                  layout: values.layout,
                  buttonLabel: values.buttonLabel || null,
                  link: values.link || null,
                }}
              />
            </div>
          </div>
        )}

        <SinhalaCard
          missing={
            missingSinhala({
              title: [title, titleSi],
              description: [description, descriptionSi],
              buttonLabel: [buttonLabel, buttonLabelSi],
            }).length
          }
        >
          <FormField
            control={form.control}
            name='titleSi'
            render={({ field }) => (
              <FormItem>
                <FormLabel>Title in Sinhala</FormLabel>
                <FormControl>
                  <Input
                    lang='si'
                    placeholder='බැනරයේ මාතෘකාව'
                    {...field}
                    value={field.value ?? ''}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name='descriptionSi'
            render={({ field }) => (
              <FormItem>
                <FormLabel>Description in Sinhala</FormLabel>
                <FormControl>
                  <Textarea
                    lang='si'
                    placeholder='කෙටි විස්තරය'
                    {...field}
                    value={field.value ?? ''}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name='buttonLabelSi'
            render={({ field }) => (
              <FormItem>
                <FormLabel>Button label in Sinhala</FormLabel>
                <FormControl>
                  <Input
                    lang='si'
                    placeholder='දැන් මිලදී ගන්න'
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
          {isPending ? 'Saving…' : banner ? 'Update banner' : 'Create banner'}
        </Button>
      </form>
    </Form>
  );
};

export default FeaturedBannerForm;
