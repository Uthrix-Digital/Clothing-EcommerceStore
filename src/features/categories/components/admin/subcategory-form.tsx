'use client';

import { missingSinhala } from '@/i18n/localized';
import { SinhalaCard } from '@/components/admin/sinhala-card';
import { useRouter } from 'next/navigation';
import { useTransition } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import slugify from 'slugify';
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
import { insertSubcategorySchema } from '@/features/categories/schemas';
import { subcategoryDefaultValues } from '@/features/categories/defaults';
import { SubcategoryInput } from '@/features/categories/types';
import {
  createSubcategory,
  updateSubcategory,
} from '@/features/categories/actions';

const toSlug = (name: string) =>
  slugify(name, { lower: true, strict: true, trim: true });

// Add or edit a subcategory of one main category. Back to the category's
// page on save.
const SubcategoryForm = ({
  category,
  subcategory,
}: {
  category: { id: string; slug: string };
  subcategory?: SubcategoryInput & { id: string };
}) => {
  const router = useRouter();
  const { toast } = useToast();
  const [isPending, startTransition] = useTransition();

  const form = useForm<SubcategoryInput>({
    resolver: zodResolver(insertSubcategorySchema),
    defaultValues: subcategory ?? subcategoryDefaultValues(category.id),
  });

  // Text with English but no Sinhala yet (badge on the Sinhala card)
  const [name, nameSi] = form.watch(['name', 'nameSi']);

  const onSubmit = (values: SubcategoryInput) => {
    startTransition(async () => {
      const res = subcategory
        ? await updateSubcategory({ ...values, id: subcategory.id })
        : await createSubcategory(values);

      if (!res.success) {
        toast({ variant: 'destructive', description: res.message });
        return;
      }
      toast({ description: res.message });
      router.push(`/admin/categories/${category.id}`);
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
                    placeholder='e.g. Cot mobiles'
                    {...field}
                    onChange={(event) => {
                      field.onChange(event);
                      if (!subcategory && !form.getFieldState('slug').isDirty) {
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
                    <Input placeholder='cot-mobiles' {...field} />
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
                  Its address: /search?category={category.slug}&amp;sub=
                  {field.value || 'slug'}.
                  {subcategory && ' Changing it breaks links shared earlier.'}
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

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
                    placeholder='උප කාණ්ඩයේ නම'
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
            : subcategory
              ? 'Update subcategory'
              : 'Create subcategory'}
        </Button>
      </form>
    </Form>
  );
};

export default SubcategoryForm;
