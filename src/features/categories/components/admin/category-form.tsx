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
import CategoryIcon from '@/features/categories/components/category-icon';
import { insertCategorySchema } from '@/features/categories/schemas';
import { categoryDefaultValues } from '@/features/categories/defaults';
import { CategoryInput } from '@/features/categories/types';
import { CATEGORY_ICON_SIZE } from '@/features/categories/constants';
import {
  createCategory,
  updateCategory,
  uploadCategoryIcon,
} from '@/features/categories/actions';

const toSlug = (name: string) =>
  slugify(name, { lower: true, strict: true, trim: true });

// Removing the icon only changes the form. The stored file is deleted when
// the category is saved, if no other category uses it
// (features/categories/service.ts).
const CategoryForm = ({
  category,
}: {
  category?: CategoryInput & { id: string };
}) => {
  const router = useRouter();
  const { toast } = useToast();
  const [isPending, startTransition] = useTransition();

  const form = useForm<CategoryInput>({
    resolver: zodResolver(insertCategorySchema),
    defaultValues: category ?? categoryDefaultValues,
  });

  const icon = form.watch('icon');

  // Text with English but no Sinhala yet (badge on the Sinhala card)
  const [name, nameSi] = form.watch(['name', 'nameSi']);

  const onSubmit = (values: CategoryInput) => {
    startTransition(async () => {
      const res = category
        ? await updateCategory({ ...values, id: category.id })
        : await createCategory(values);

      if (!res.success) {
        toast({ variant: 'destructive', description: res.message });
        return;
      }
      toast({ description: res.message });
      router.push('/admin/categories');
    });
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className='space-y-8'>
        <div className='grid gap-5 md:grid-cols-2'>
          <FormField
            control={form.control}
            name='name'
            render={({ field }) => (
              <FormItem>
                <FormLabel>Name</FormLabel>
                <FormControl>
                  <Input
                    placeholder='e.g. Felt Toys'
                    {...field}
                    onChange={(event) => {
                      field.onChange(event);
                      // New categories: keep the slug in step with the name
                      // until it is edited by hand
                      if (!category && !form.getFieldState('slug').isDirty) {
                        form.setValue('slug', toSlug(event.target.value));
                      }
                    }}
                  />
                </FormControl>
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
                    <Input placeholder='felt-toys' {...field} />
                    <Button
                      type='button'
                      variant='outline'
                      onClick={() =>
                        form.setValue('slug', toSlug(form.getValues('name')), {
                          shouldValidate: true,
                        })
                      }
                    >
                      Generate
                    </Button>
                  </div>
                </FormControl>
                <FormDescription>
                  The category&apos;s address: /search?category=
                  {field.value || 'slug'}.
                  {category && ' Changing it breaks links shared earlier.'}
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <FormField
          control={form.control}
          name='icon'
          render={() => (
            <FormItem>
              <FormLabel>Icon (optional)</FormLabel>
              <FormDescription>
                Shown exactly as uploaded in the home page&apos;s &quot;Shop by
                category&quot;, so include the background shape with the
                illustration. Upload a square PNG or WebP with a transparent
                background, about {CATEGORY_ICON_SIZE.width} ×{' '}
                {CATEGORY_ICON_SIZE.height} px. Without one, a coloured circle
                with the first letter is shown.
              </FormDescription>
              {icon ? (
                <div className='flex items-end gap-4'>
                  <CategoryIcon
                    icon={icon}
                    name={form.getValues('name')}
                    className='w-[140px]'
                  />
                  <Button
                    type='button'
                    variant='outline'
                    size='sm'
                    onClick={() => form.setValue('icon', null)}
                  >
                    <X className='size-4' /> Remove icon
                  </Button>
                </div>
              ) : (
                <div>
                  <ImageUpload
                    label='Upload icon'
                    upload={uploadCategoryIcon}
                    onUploaded={(url) => form.setValue('icon', url)}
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
                <FormLabel>Show in the store</FormLabel>
              </FormItem>
            )}
          />
        </div>

        <SinhalaCard
          missing={
            missingSinhala({
              name: [name, nameSi],
            }).length
          }
        >
          <FormField
            control={form.control}
            name='nameSi'
            render={({ field }) => (
              <FormItem>
                <FormLabel>Name in Sinhala</FormLabel>
                <FormControl>
                  <Input
                    lang='si'
                    placeholder='උදා. ෆෙල්ට් සෙල්ලම් බඩු'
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
            : category
              ? 'Update category'
              : 'Create category'}
        </Button>
      </form>
    </Form>
  );
};

export default CategoryForm;
