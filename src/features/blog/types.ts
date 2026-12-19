import { z } from 'zod';
import { insertBlogPostSchema } from '@/features/blog/schemas';

// What the admin form edits (tags as one comma-separated line)
export type BlogPostInput = z.input<typeof insertBlogPostSchema>;

// A post on the /blog list and in the sidebar: no content
export type BlogPostSummary = {
  slug: string;
  title: string;
  excerpt: string;
  image: string;
  category: string;
  date: string; // 'YYYY-MM-DD'
};

// A whole post, for /blog/[slug]
export type BlogPost = BlogPostSummary & {
  content: string;
  tags: string[];
  updatedAt: string; // ISO time
};

export type BlogFilters = {
  q?: string;
  category?: string;
  tag?: string;
};
