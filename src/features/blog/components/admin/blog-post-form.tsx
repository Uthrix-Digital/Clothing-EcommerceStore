'use client';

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
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import RichTextEditor from '@/components/shared/rich-text-editor';
import { SinhalaCard } from '@/components/admin/sinhala-card';
import { missingSinhala } from '@/i18n/localized';
import { contentText } from '@/features/blog/content';
import ImageUpload from '@/features/products/components/image-upload';
import ImagePreview, {
  px,
} from '@/features/banners/components/admin/image-preview';
import { insertBlogPostSchema } from '@/features/blog/schemas';
import { blogPostDefaultValues } from '@/features/blog/defaults';
import { BlogPostInput } from '@/features/blog/types';
import { BLOG_IMAGE_SIZE } from '@/features/blog/constants';
import {
  createBlogPost,
  updateBlogPost,
  uploadBlogImage,
} from '@/features/blog/actions';

const toSlug = (title: string) =>
  slugify(title, { lower: true, strict: true, trim: true });

// Removing the cover image only changes the form. The stored file is deleted
// when the post is saved, if no other post uses it (features/blog/service.ts).
const BlogPostForm = ({
  post,
  today,
  categories,
}: {
  post?: BlogPostInput & { id: string };
  // The business's calendar date, the default publish date for new posts
  today: string;
  // Categories to suggest in the category box
  categories: string[];
}) => {
  const router = useRouter();
  const { toast } = useToast();
  const [isPending, startTransition] = useTransition();

  const form = useForm<BlogPostInput>({
    // raw: submit what was typed (tags as one line); the server action
    // parses it again, and its schema turns the line into a list
    resolver: zodResolver(insertBlogPostSchema, undefined, { raw: true }),
    defaultValues: post ?? blogPostDefaultValues(today),
  });

  const image = form.watch('image');

  // Fields with English text but no Sinhala yet (badge on the Sinhala card)
  const [title, titleSi, excerpt, excerptSi, content, contentSi] = form.watch([
    'title',
    'titleSi',
    'excerpt',
    'excerptSi',
    'content',
    'contentSi',
  ]);
  const missing = missingSinhala({
    title: [title, titleSi],
    excerpt: [excerpt, excerptSi],
    // The editor holds HTML; only its words count
    content: [contentText(content ?? ''), contentText(contentSi ?? '')],
  }).length;

  const onSubmit = (values: BlogPostInput) => {
    startTransition(async () => {
      const res = post
        ? await updateBlogPost({ ...values, id: post.id })
        : await createBlogPost(values);

      if (!res.success) {
        toast({ variant: 'destructive', description: res.message });
        return;
      }
      toast({ description: res.message });
      router.push('/admin/blog');
    });
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className='space-y-8'>
        <FormField
          control={form.control}
          name='title'
          render={({ field }) => (
            <FormItem>
              <FormLabel>Title</FormLabel>
              <FormControl>
                <Input
                  placeholder='e.g. Choosing safe toys for babies'
                  {...field}
                  onChange={(event) => {
                    field.onChange(event);
                    // New posts: keep the slug in step with the title until
                    // it is edited by hand
                    if (!post && !form.getFieldState('slug').isDirty) {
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
                  <Input placeholder='choosing-safe-toys' {...field} />
                  <Button
                    type='button'
                    variant='outline'
                    onClick={() =>
                      form.setValue('slug', toSlug(form.getValues('title')), {
                        shouldValidate: true,
                      })
                    }
                  >
                    Generate
                  </Button>
                </div>
              </FormControl>
              <FormDescription>
                The post&apos;s address: /blog/{field.value || 'slug'}.
                {post && ' Changing it breaks links shared earlier.'}
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name='excerpt'
          render={({ field }) => (
            <FormItem>
              <FormLabel>Summary</FormLabel>
              <FormControl>
                <Textarea rows={3} {...field} />
              </FormControl>
              <FormDescription>
                Shown on the blog list and in search engine and social share
                previews. One or two sentences.
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name='content'
          render={({ field, fieldState }) => (
            <FormItem>
              <FormLabel>Content</FormLabel>
              <FormControl>
                <RichTextEditor
                  value={field.value}
                  onChange={field.onChange}
                  onBlur={field.onBlur}
                  placeholder='Write the post. Use headings for each section.'
                  aria-invalid={!!fieldState.error}
                />
              </FormControl>
              <FormDescription>
                Shown with this formatting on the post. Use Heading for each
                main section and Subheading inside it; links to the store (e.g.
                /search?age=0-2-years) stay on the site.
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        <SinhalaCard missing={missing}>
          <p className='-mt-2 text-sm text-muted-foreground'>
            The Sinhala page (/si/blog/{form.watch('slug') || 'slug'}) goes live
            once the title and content are both filled in. Until then the
            Sinhala store shows the English post. Write it naturally for Sri
            Lankan parents rather than word for word.
          </p>
          <FormField
            control={form.control}
            name='titleSi'
            render={({ field }) => (
              <FormItem>
                <FormLabel>Title in Sinhala</FormLabel>
                <FormControl>
                  <Input
                    lang='si'
                    placeholder='ලිපියේ මාතෘකාව'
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
            name='excerptSi'
            render={({ field }) => (
              <FormItem>
                <FormLabel>Summary in Sinhala</FormLabel>
                <FormControl>
                  <Textarea
                    lang='si'
                    rows={3}
                    placeholder='බ්ලොග් ලැයිස්තුවේ පෙන්වන කෙටි සාරාංශය'
                    {...field}
                    value={field.value ?? ''}
                  />
                </FormControl>
                <FormDescription>
                  Left empty, the Sinhala page shows the English summary.
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name='contentSi'
            render={({ field, fieldState }) => (
              <FormItem>
                <FormLabel>Content in Sinhala</FormLabel>
                <FormControl>
                  <RichTextEditor
                    value={field.value ?? ''}
                    onChange={field.onChange}
                    onBlur={field.onBlur}
                    placeholder='ලිපිය සිංහලෙන් ලියන්න. එක් එක් කොටසට මාතෘකා යොදන්න.'
                    aria-invalid={!!fieldState.error}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </SinhalaCard>

        <FormField
          control={form.control}
          name='image'
          render={() => (
            <FormItem>
              <FormLabel>Cover image</FormLabel>
              <FormDescription>
                Shown on the blog list, at the top of the post and in share
                previews. About {px(BLOG_IMAGE_SIZE)} (landscape) looks best.
              </FormDescription>
              {image ? (
                <ImagePreview
                  src={image}
                  label='cover image'
                  className='aspect-[594/320] max-w-xl'
                  onRemove={() =>
                    form.setValue('image', '', { shouldValidate: true })
                  }
                />
              ) : (
                <div>
                  <ImageUpload
                    label='Upload cover image'
                    upload={uploadBlogImage}
                    onUploaded={(url) =>
                      form.setValue('image', url, { shouldValidate: true })
                    }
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
            name='category'
            render={({ field }) => (
              <FormItem>
                <FormLabel>Category</FormLabel>
                <FormControl>
                  <Input
                    list='blog-categories'
                    placeholder='e.g. Toy Safety'
                    autoComplete='off'
                    {...field}
                  />
                </FormControl>
                <datalist id='blog-categories'>
                  {categories.map((c) => (
                    <option key={c} value={c} />
                  ))}
                </datalist>
                <FormDescription>
                  Pick one or type a new one. The blog sidebar lists the
                  categories of published posts.
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name='tags'
            render={({ field }) => (
              <FormItem>
                <FormLabel>Tags (optional)</FormLabel>
                <FormControl>
                  <Input placeholder='Tips & Tricks, Top Toy' {...field} />
                </FormControl>
                <FormDescription>Separate tags with commas.</FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <div className='grid gap-5 md:grid-cols-2'>
          <FormField
            control={form.control}
            name='publishedAt'
            render={({ field }) => (
              <FormItem>
                <FormLabel>Publish date</FormLabel>
                <FormControl>
                  <Input type='date' {...field} />
                </FormControl>
                <FormDescription>
                  Shown on the post. Newer dates list first.
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name='isPublished'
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
                <FormLabel>Published (untick to keep as a draft)</FormLabel>
              </FormItem>
            )}
          />
        </div>

        <Button type='submit' size='lg' disabled={isPending} className='w-full'>
          {isPending ? 'Saving…' : post ? 'Update post' : 'Create post'}
        </Button>
      </form>
    </Form>
  );
};

export default BlogPostForm;
