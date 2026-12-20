'use client';

import { useToast } from '@/hooks/use-toast';
import { productDefaultValues } from '@/features/products/defaults';
import {
  insertProductSchema,
  updateProductSchema,
} from '@/features/products/schemas';
import { ProductWithColors } from '@/features/products/types';
import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'next/navigation';
import { ControllerRenderProps, SubmitHandler, useForm } from 'react-hook-form';
import { z } from 'zod';
import {
  Form,
  FormControl,
  FormField,
  FormDescription,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import Link from 'next/link';
import { CategoryOption } from '@/features/categories/types';
import slugify from 'slugify';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import {
  createProduct,
  updateProduct,
  uploadRailImage,
} from '@/features/products/actions';
import RailImagePreview from '@/features/products/components/admin/rail-image-preview';
import {
  RAIL_IMAGE_HEIGHT,
  RAIL_IMAGE_WIDTH,
} from '@/features/products/rail-image-spec';
import ImageUpload from '@/features/products/components/image-upload';
import { Card, CardContent } from '@/components/ui/card';
import Image from 'next/image';
import { Checkbox } from '@/components/ui/checkbox';
import { X } from 'lucide-react';
import ProductOptionsFields from '@/features/products/components/admin/product-options-fields';
import ProductVideosField from '@/features/products/components/admin/product-videos-field';
import RichTextEditor from '@/components/shared/rich-text-editor';

// Removes an image from the form only. The stored file is deleted when the
// product is saved, if nothing else still uses it (features/products/service.ts).
const RemoveImageButton = ({
  label,
  onClick,
}: {
  label: string;
  onClick: () => void;
}) => (
  <button
    type='button'
    aria-label={label}
    title={label}
    onClick={onClick}
    className='absolute -top-2 -right-2 flex-center w-6 h-6 rounded-full bg-destructive text-destructive-foreground shadow hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring'
  >
    <X className='w-3.5 h-3.5' />
  </button>
);

// Select value for "no subcategory" (the field itself holds null)
const NO_SUBCATEGORY = 'none';

const ProductForm = ({
  type,
  product,
  productId,
  categories,
}: {
  type: 'Create' | 'Update';
  product?: ProductWithColors;
  productId?: string;
  categories: CategoryOption[];
}) => {
  const router = useRouter();
  const { toast } = useToast();

  const form = useForm<z.infer<typeof insertProductSchema>>({
    resolver:
      type === 'Update'
        ? zodResolver(updateProductSchema)
        : zodResolver(insertProductSchema),
    defaultValues:
      product && type === 'Update' ? product : productDefaultValues,
  });

  const onSubmit: SubmitHandler<z.infer<typeof insertProductSchema>> = async (
    values
  ) => {
    // On Create
    if (type === 'Create') {
      const res = await createProduct(values);

      if (!res.success) {
        toast({
          variant: 'destructive',
          description: res.message,
        });
      } else {
        toast({
          description: res.message,
        });
        router.push('/admin/products');
      }
    }

    // On Update
    if (type === 'Update') {
      if (!productId) {
        router.push('/admin/products');
        return;
      }

      const res = await updateProduct({ ...values, id: productId });

      if (!res.success) {
        toast({
          variant: 'destructive',
          description: res.message,
        });
      } else {
        toast({
          description: res.message,
        });
        router.push('/admin/products');
      }
    }
  };

  const images = form.watch('images');
  // Colour photos are listed in the Images card too (read-only there: they
  // are added and removed on their colour), as the store gallery shows them
  // with the main photos. Only while colours are switched on, as in the store.
  const hasColors = form.watch('hasColors');
  const colors = form.watch('colors');
  const colorPhotos = hasColors
    ? (colors ?? []).flatMap((color) =>
        (color.images ?? [])
          .filter((image) => !images.includes(image))
          .map((image) => ({ image, color }))
      )
    : [];
  // The subcategory picker offers the chosen category's subcategories
  const categoryId = form.watch('categoryId');
  const subcategories =
    categories.find((c) => c.id === categoryId)?.subcategories ?? [];
  const subcategoryItems = [
    { value: NO_SUBCATEGORY, label: 'None' },
    ...subcategories.map((sub) => ({
      value: sub.id,
      label: sub.isActive ? sub.name : `${sub.name} (hidden)`,
    })),
  ];
  const isFeatured = form.watch('isFeatured');
  const banner = form.watch('banner');
  const railImage = form.watch('railImage');

  return (
    <Form {...form}>
      <form
        method='POST'
        onSubmit={form.handleSubmit(onSubmit)}
        className='space-y-8'
      >
        <div className='flex flex-col md:flex-row gap-5'>
          {/* Name */}
          <FormField
            control={form.control}
            name='name'
            render={({
              field,
            }: {
              field: ControllerRenderProps<
                z.infer<typeof insertProductSchema>,
                'name'
              >;
            }) => (
              <FormItem className='w-full'>
                <FormLabel>Name</FormLabel>
                <FormControl>
                  <Input placeholder='Enter product name' {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          {/* Slug */}
          <FormField
            control={form.control}
            name='slug'
            render={({
              field,
            }: {
              field: ControllerRenderProps<
                z.infer<typeof insertProductSchema>,
                'slug'
              >;
            }) => (
              <FormItem className='w-full'>
                <FormLabel>Name</FormLabel>
                <FormControl>
                  <div className='relative'>
                    <Input placeholder='Enter slug' {...field} />
                    <Button
                      type='button'
                      className='bg-gray-500 hover:bg-gray-600 text-white px-4 py-1 mt-2'
                      onClick={() => {
                        form.setValue(
                          'slug',
                          slugify(form.getValues('name'), { lower: true })
                        );
                      }}
                    >
                      Generate
                    </Button>
                  </div>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        <div className='flex flex-col md:flex-row gap-5'>
          {/* Category */}
          <FormField
            control={form.control}
            name='categoryId'
            render={({
              field,
            }: {
              field: ControllerRenderProps<
                z.infer<typeof insertProductSchema>,
                'categoryId'
              >;
            }) => (
              <FormItem className='w-full'>
                <FormLabel>Category</FormLabel>
                <Select
                  value={field.value || null}
                  items={categories.map((c) => ({
                    value: c.id,
                    label: c.isActive ? c.name : `${c.name} (hidden)`,
                  }))}
                  onValueChange={(value) => {
                    field.onChange(value);
                    // A subcategory belongs to one category
                    const sub = form.getValues('subcategoryId');
                    const next = categories.find((c) => c.id === value);
                    if (sub && !next?.subcategories.some((x) => x.id === sub)) {
                      form.setValue('subcategoryId', null);
                    }
                  }}
                >
                  <FormControl>
                    <SelectTrigger ref={field.ref} onBlur={field.onBlur}>
                      <SelectValue placeholder='Choose a category' />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {categories.map((c) => (
                      <SelectItem key={c.id} value={c.id}>
                        {c.isActive ? c.name : `${c.name} (hidden)`}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormDescription>
                  Missing one?{' '}
                  <Link
                    href='/admin/categories/create'
                    target='_blank'
                    className='underline'
                  >
                    Add a category
                  </Link>
                  , then reload this page.
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />
          {/* Brand */}
          <FormField
            control={form.control}
            name='brand'
            render={({
              field,
            }: {
              field: ControllerRenderProps<
                z.infer<typeof insertProductSchema>,
                'brand'
              >;
            }) => (
              <FormItem className='w-full'>
                <FormLabel>Brand</FormLabel>
                <FormControl>
                  <Input placeholder='Enter brand' {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        <div className='flex flex-col md:flex-row gap-5'>
          {/* Subcategory */}
          <FormField
            control={form.control}
            name='subcategoryId'
            render={({ field }) => (
              <FormItem className='w-full'>
                <FormLabel>Subcategory (optional)</FormLabel>
                <Select
                  value={field.value || NO_SUBCATEGORY}
                  items={subcategoryItems}
                  disabled={subcategories.length === 0}
                  onValueChange={(value) =>
                    field.onChange(value === NO_SUBCATEGORY ? null : value)
                  }
                >
                  <FormControl>
                    <SelectTrigger ref={field.ref} onBlur={field.onBlur}>
                      <SelectValue placeholder='None' />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {subcategoryItems.map((item) => (
                      <SelectItem key={item.value} value={item.value}>
                        {item.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormDescription>
                  {categoryId && subcategories.length === 0 ? (
                    <>
                      This category has no subcategories.{' '}
                      <Link
                        href={`/admin/categories/${categoryId}`}
                        target='_blank'
                        className='underline'
                      >
                        Add one
                      </Link>
                      , then reload this page.
                    </>
                  ) : (
                    'Groups the product inside its category in the shop.'
                  )}
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        <div className='flex flex-col md:flex-row gap-5'>
          {/* Price */}
          <FormField
            control={form.control}
            name='price'
            render={({
              field,
            }: {
              field: ControllerRenderProps<
                z.infer<typeof insertProductSchema>,
                'price'
              >;
            }) => (
              <FormItem className='w-full'>
                <FormLabel>Price</FormLabel>
                <FormControl>
                  <Input placeholder='Enter product price' {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          {/* Stock */}
          <FormField
            control={form.control}
            name='stock'
            render={({
              field,
            }: {
              field: ControllerRenderProps<
                z.infer<typeof insertProductSchema>,
                'stock'
              >;
            }) => (
              <FormItem className='w-full'>
                <FormLabel>Stock</FormLabel>
                <FormControl>
                  <Input placeholder='Enter stock' {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        <div className='flex flex-col md:flex-row gap-5'>
          {/* Images */}
          <FormField
            control={form.control}
            name='images'
            render={() => (
              <FormItem className='w-full'>
                <FormLabel>Images</FormLabel>
                <Card>
                  <CardContent className='space-y-2 mt-2 min-h-48'>
                    <div className='flex flex-wrap items-center gap-2'>
                      {images.map((image: string, index: number) => {
                        const linked = hasColors
                          ? colors?.find((c) => c.images?.includes(image))
                          : undefined;
                        return (
                          <div
                            key={image}
                            className='relative'
                            title={
                              linked ? `Linked to ${linked.name}` : undefined
                            }
                          >
                            <Image
                              src={image}
                              alt={`Product image ${index + 1}`}
                              className='w-20 h-20 object-cover object-center rounded-sm'
                              width={100}
                              height={100}
                            />
                            {linked && (
                              <span
                                aria-hidden
                                className='absolute bottom-1 right-1 size-3.5 rounded-full border-2 border-white shadow'
                                style={{ backgroundColor: linked.hex }}
                              />
                            )}
                            <RemoveImageButton
                              label={`Remove image ${index + 1}`}
                              onClick={() =>
                                form.setValue(
                                  'images',
                                  form
                                    .getValues('images')
                                    .filter((img) => img !== image),
                                  { shouldValidate: true }
                                )
                              }
                            />
                          </div>
                        );
                      })}
                      <FormControl>
                        <ImageUpload
                          onUploaded={(url) => {
                            form.setValue(
                              'images',
                              [...form.getValues('images'), url],
                              { shouldValidate: true }
                            );
                          }}
                        />
                      </FormControl>
                    </div>
                    {colorPhotos.length > 0 && (
                      <div className='space-y-2 pt-3'>
                        <p className='text-xs text-muted-foreground'>
                          Colour photos (added under Colours below). They show
                          with these in the store gallery. A photo that is
                          already here: link it to its colour with &ldquo;Or use
                          a photo from Images&rdquo; instead of uploading it
                          again, so it shows once.
                        </p>
                        <div className='flex flex-wrap items-center gap-2'>
                          {colorPhotos.map(({ image, color }) => (
                            <div
                              key={`${color.name}:${image}`}
                              className='relative'
                              title={color.name}
                            >
                              <Image
                                src={image}
                                alt={`${color.name} photo`}
                                className='w-20 h-20 object-cover object-center rounded-sm'
                                width={100}
                                height={100}
                              />
                              <span
                                aria-hidden
                                className='absolute bottom-1 right-1 size-3.5 rounded-full border-2 border-white shadow'
                                style={{ backgroundColor: color.hex }}
                              />
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        {/* Cut-out for the home page's best sellers rail */}
        <FormField
          control={form.control}
          name='railImage'
          render={() => (
            <FormItem className='w-full'>
              <FormLabel>Hanger photo (optional)</FormLabel>
              <Card>
                <CardContent className='mt-2 flex flex-col gap-5 sm:flex-row sm:items-start'>
                  <RailImagePreview
                    src={railImage ?? null}
                    onRemove={() =>
                      form.setValue('railImage', null, { shouldDirty: true })
                    }
                  />
                  <div className='flex flex-col gap-3'>
                    <FormDescription className='max-w-md'>
                      The garment on its own, laid flat, with the background
                      removed and no hanger: a transparent PNG or WebP, ideally{' '}
                      {RAIL_IMAGE_WIDTH} × {RAIL_IMAGE_HEIGHT} px or bigger, up
                      to 4 MB. Any size works: on upload the empty border is
                      trimmed and the garment is fitted into a{' '}
                      {RAIL_IMAGE_WIDTH} × {RAIL_IMAGE_HEIGHT} frame, as wide as
                      it fits, centred, with the collar at the top where the
                      hanger holds it. It hangs on the home page&apos;s
                      &ldquo;The best sellers&rdquo; rail; without it the rail
                      shows the first photo as a framed card.
                    </FormDescription>
                    <FormControl>
                      <ImageUpload
                        label={
                          railImage
                            ? 'Replace hanger photo'
                            : 'Upload hanger photo'
                        }
                        upload={uploadRailImage}
                        accept='image/png,image/webp'
                        showMessage
                        onUploaded={(url) =>
                          form.setValue('railImage', url, {
                            shouldDirty: true,
                          })
                        }
                      />
                    </FormControl>
                  </div>
                </CardContent>
              </Card>
              <FormMessage />
            </FormItem>
          )}
        />
        <ProductVideosField form={form} />
        <ProductOptionsFields form={form} />
        <div>
          {/* isFeatured */}
          Featured Product
          <Card>
            <CardContent className='space-y-2 mt-2'>
              <FormField
                control={form.control}
                name='isFeatured'
                render={({ field }) => (
                  <FormItem className='space-x-2 items-center'>
                    <FormControl>
                      <Checkbox
                        checked={field.value}
                        onCheckedChange={field.onChange}
                      />
                    </FormControl>
                    <FormLabel>Is Featured?</FormLabel>
                  </FormItem>
                )}
              />
              {isFeatured && banner && (
                <div className='relative'>
                  <Image
                    src={banner}
                    alt='banner image'
                    className='w-full object-cover object-center rounded-sm'
                    width={1920}
                    height={680}
                  />
                  <RemoveImageButton
                    label='Remove banner'
                    onClick={() => form.setValue('banner', null)}
                  />
                </div>
              )}

              {isFeatured && !banner && (
                <ImageUpload
                  label='Upload banner'
                  onUploaded={(url) => form.setValue('banner', url)}
                />
              )}
            </CardContent>
          </Card>
        </div>
        <div className='flex flex-col gap-5'>
          {/* Short description: plain text under the price */}
          <FormField
            control={form.control}
            name='description'
            render={({
              field,
            }: {
              field: ControllerRenderProps<
                z.infer<typeof insertProductSchema>,
                'description'
              >;
            }) => (
              <FormItem className='w-full'>
                <FormLabel>Short description</FormLabel>
                <FormControl>
                  <Textarea
                    placeholder='One or two sentences shown under the price'
                    className='min-h-24 resize-y'
                    {...field}
                  />
                </FormControl>
                <FormDescription>
                  Plain text under the price on the product page, and in shop
                  lists and search results.
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Full description: rich text for the Description tab */}
          <FormField
            control={form.control}
            name='fullDescription'
            render={({ field, fieldState }) => (
              <FormItem className='w-full'>
                <FormLabel>Full description</FormLabel>
                <FormControl>
                  <RichTextEditor
                    value={field.value ?? ''}
                    onChange={field.onChange}
                    onBlur={field.onBlur}
                    placeholder='Materials, sizes, care instructions…'
                    aria-invalid={!!fieldState.error}
                  />
                </FormControl>
                <FormDescription>
                  Shown with this formatting under the Description tab. Left
                  empty, the tab shows the short description.
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <div>
          <Button
            type='submit'
            size='lg'
            disabled={form.formState.isSubmitting}
            className='button col-span-2 w-full'
          >
            {form.formState.isSubmitting ? 'Submitting' : `${type} Product`}
          </Button>
        </div>
      </form>
    </Form>
  );
};

export default ProductForm;
