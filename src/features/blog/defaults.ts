import { BlogPostInput } from '@/features/blog/types';

export const blogPostDefaultValues = (today: string): BlogPostInput => ({
  title: '',
  slug: '',
  excerpt: '',
  content: '',
  image: '',
  category: '',
  tags: '',
  publishedAt: today,
  isPublished: true,
});
