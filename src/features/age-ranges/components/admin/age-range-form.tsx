'use client';

import { missingSinhala } from '@/i18n/localized';
import { SinhalaCard } from '@/components/admin/sinhala-card';
import { useRouter } from 'next/navigation';
import { useTransition } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import slugify from 'slugify';
import { X } from 'lucide-react';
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
import AgeRangeBlob from '@/features/age-ranges/components/age-range-blob';
import { insertAgeRangeSchema } from '@/features/age-ranges/schemas';
import { ageRangeDefaultValues } from '@/features/age-ranges/defaults';
import { AgeRangeInput } from '@/features/age-ranges/types';
import { AGE_RANGE_IMAGE_SIZE } from '@/features/age-ranges/constants';
import { ageRangeName } from '@/features/age-ranges/format';
import {
  createAgeRange,
  updateAgeRange,
  uploadAgeRangeImage,
} from '@/features/age-ranges/actions';

// "0 - 2" + "Years" -> "0-2-years"
const toSlug = (label: string, unit: string) =>
  slugify(`${label} ${unit}`, { lower: true, strict: true, trim: true });

// Removing the photo only changes the form. The stored file is deleted when
// the age range is saved, if no other range uses it
// (features/age-ranges/service.ts).
const AgeRangeForm = ({
  ageRange,
}: {
  ageRange?: AgeRangeInput & { id: string };
}) => {
  const router = useRouter();
  const { toast } = useToast();
  const [isPending, startTransition] = useTransition();

  const form = useForm<AgeRangeInput>({
    resolver: zodResolver(insertAgeRangeSchema),
    defaultValues: ageRange ?? ageRangeDefaultValues,
  });

  const [image, label, unit, unitSi] = form.watch([
    'image',
    'label',
    'unit',
    'unitSi',
  ]);

  // New ranges: keep the slug in step until it is edited by hand
  const syncSlug = () => {
    if (!ageRange && !form.getFieldState('slug').isDirty) {
      form.setValue(
        'slug',
        toSlug(form.getValues('label'), form.getValues('unit'))
      );
    }
  };

  const onSubmit = (values: AgeRangeInput) => {
    startTransition(async () => {
      const res = ageRange
        ? await updateAgeRange({ ...values, id: ageRange.id })
        : await createAgeRange(values);

      if (!res.success) {
        toast({ variant: 'destructive', description: res.message });
        return;
      }
      toast({ description: res.message });
      router.push('/admin/age-ranges');
    });
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className='space-y-8'>
        <div className='grid gap-5 md:grid-cols-3'>
          <FormField
            control={form.control}
            name='label'
            render={({ field }) => (
              <FormItem>
                <FormLabel>Ages</FormLabel>
                <FormControl>
                  <Input
                    placeholder='e.g. 0 - 2'
                    {...field}
                    onChange={(event) => {
                      field.onChange(event);
                      syncSlug();
                    }}
                  />
                </FormControl>
                <FormDescription>The big text on the tile.</FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name='unit'
            render={({ field }) => (
              <FormItem>
                <FormLabel>Caption</FormLabel>
                <FormControl>
                  <Input
                    placeholder='Years'
                    {...field}
                    onChange={(event) => {
                      field.onChange(event);
                      syncSlug();
                    }}
                  />
                </FormControl>
                <FormDescription>
                  The line under it, e.g. Years or Months.
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name='slug'
            render={({ field }) => (
              <FormItem>
                <FormLabel>Slug</FormLabel>
                <FormControl>
                  <div className='flex gap-2'>
                    <Input placeholder='0-2-years' {...field} />
                    <Button
                      type='button'
                      variant='outline'
                      onClick={() =>
                        form.setValue(
                          'slug',
                          toSlug(
                            form.getValues('label'),
                            form.getValues('unit')
                          ),
                          { shouldValidate: true }
                        )
                      }
                    >
                      Generate
                    </Button>
                  </div>
                </FormControl>
                <FormDescription>
                  Its address: /search?age={field.value || 'slug'}.
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <FormField
          control={form.control}
          name='image'
          render={() => (
            <FormItem>
              <FormLabel>Photo (optional)</FormLabel>
              <FormDescription>
                Cropped to the coloured shape on the home page&apos;s &quot;Shop
                by age&quot;. Upload a square photo of a child, about{' '}
                {AGE_RANGE_IMAGE_SIZE.width} × {AGE_RANGE_IMAGE_SIZE.height} px;
                a cut-out on a transparent background looks best. Without one,
                the shape shows the ages.
              </FormDescription>
              <div className='flex flex-wrap items-end gap-4'>
                <AgeRangeBlob
                  id='preview'
                  image={image}
                  label={label || '0 - 2'}
                  alt={`Preview: ${ageRangeName({ label, unit })}`}
                  className='w-[160px]'
                />
                {image ? (
                  <Button
                    type='button'
                    variant='outline'
                    size='sm'
                    onClick={() => form.setValue('image', null)}
                  >
                    <X className='size-4' /> Remove photo
                  </Button>
                ) : (
                  <ImageUpload
                    label='Upload photo'
                    upload={uploadAgeRangeImage}
                    onUploaded={(url) => form.setValue('image', url)}
                  />
                )}
              </div>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className='grid gap-5 md:grid-cols-2'>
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
                  Lower numbers show first (youngest first).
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
                <FormLabel>Show in the store</FormLabel>
              </FormItem>
            )}
          />
        </div>

        <SinhalaCard
          missing={
            missingSinhala({
              unit: [unit, unitSi],
            }).length
          }
        >
          <FormField
            control={form.control}
            name='unitSi'
            render={({ field }) => (
              <FormItem>
                <FormLabel>Unit in Sinhala</FormLabel>
                <FormControl>
                  <Input
                    lang='si'
                    placeholder='අවුරුදු'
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
          {isPending
            ? 'Saving…'
            : ageRange
              ? 'Update age range'
              : 'Create age range'}
        </Button>
      </form>
    </Form>
  );
};

export default AgeRangeForm;
