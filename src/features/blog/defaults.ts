import { BlogPostInput } from '@/features/blog/types';

export const blogPostDefaultValues = (today: string): BlogPostInput => ({
  title: '',
  slug: '',
  excerpt: '',
  content: '',
  titleSi: '',
  excerptSi: '',
  contentSi: '',
  image: '',
  category: '',
  tags: '',
  publishedAt: today,
  isPublished: true,
});
