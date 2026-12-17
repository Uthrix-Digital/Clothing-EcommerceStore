import { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import DeleteDialog from '@/components/shared/delete-dialog';
import Pagination from '@/components/shared/pagination';
import { requireAdmin } from '@/lib/auth/guards';
import { getBlogPostsForAdmin } from '@/features/blog/queries';
import { deleteBlogPost } from '@/features/blog/actions';
import { formatPostDate } from '@/features/blog/content';
import { SinhalaMissingBadge } from '@/components/admin/sinhala-card';
import PublishToggle from '@/features/blog/components/admin/publish-toggle';

export const metadata: Metadata = {
  title: 'Blog',
};

const AdminBlogPage = async (props: {
  searchParams: Promise<{ page?: string; query?: string }>;
}) => {
  await requireAdmin();

  const { page = '1', query: searchText } = await props.searchParams;
  const { posts, total, totalPages } = await getBlogPostsForAdmin({
    page: Number(page) || 1,
    query: searchText,
  });

  return (
    <div className='space-y-4'>
      <div className='flex-between flex-wrap gap-4'>
        <div>
          <h1 className='h2-bold'>Blog</h1>
          <p className='text-sm text-muted-foreground'>
            Published posts show on /blog, newest first. Drafts stay hidden.
          </p>
        </div>
        <Button
          render={<Link href='/admin/blog/create' />}
          nativeButton={false}
        >
          Add post
        </Button>
      </div>

      {searchText && (
        <div>
          Filtered by <i>&quot;{searchText}&quot;</i> ({total}){' '}
          <Link href='/admin/blog'>
            <Button variant='outline' size='sm'>
              Remove filter
            </Button>
          </Link>
        </div>
      )}

      {posts.length === 0 ? (
        <p className='rounded-md border border-dashed py-12 text-center text-muted-foreground'>
          {searchText ? 'No posts match this search.' : 'No posts yet.'}
        </p>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className='w-[120px]'>IMAGE</TableHead>
              <TableHead>TITLE</TableHead>
              <TableHead>CATEGORY</TableHead>
              <TableHead>DATE</TableHead>
              <TableHead>STATUS</TableHead>
              <TableHead className='w-[260px]'>ACTIONS</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {posts.map((post) => (
              <TableRow key={post.id}>
                <TableCell>
                  <div className='relative aspect-[594/320] w-[104px] overflow-hidden rounded'>
                    {post.image ? (
                      <Image
                        src={post.image}
                        alt=''
                        fill
                        sizes='104px'
                        className='object-cover'
                      />
                    ) : (
                      // Drafts from the daily writing task have no cover yet
                      <div className='flex-center h-full bg-muted text-center text-[11px] text-muted-foreground'>
                        No cover
                      </div>
                    )}
                  </div>
                </TableCell>
                <TableCell>
                  <div className='font-medium'>{post.title}</div>
                  <div className='text-xs text-muted-foreground'>
                    /blog/{post.slug}
                  </div>
                  {/* No Sinhala page until the title and content are in */}
                  {!post.hasSinhala && (
                    <div className='mt-1'>
                      <SinhalaMissingBadge count={1} />
                    </div>
                  )}
                </TableCell>
                <TableCell>{post.category}</TableCell>
                <TableCell className='whitespace-nowrap'>
                  {formatPostDate(post.date)}
                </TableCell>
                <TableCell>
                  {post.isPublished ? (
                    <Badge>Published</Badge>
                  ) : (
                    <Badge variant='secondary'>Draft</Badge>
                  )}
                </TableCell>
                <TableCell>
                  <div className='flex flex-wrap gap-1'>
                    <Button
                      render={<Link href={`/admin/blog/${post.id}`} />}
                      nativeButton={false}
                      variant='outline'
                      size='sm'
                    >
                      Edit
                    </Button>
                    {post.isPublished && (
                      <Button
                        render={
                          <Link href={`/blog/${post.slug}`} target='_blank' />
                        }
                        nativeButton={false}
                        variant='ghost'
                        size='sm'
                      >
                        View
                      </Button>
                    )}
                    <PublishToggle
                      id={post.id}
                      isPublished={post.isPublished}
                    />
                    <DeleteDialog id={post.id} action={deleteBlogPost} />
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}

      {totalPages > 1 && (
        <Pagination page={Number(page) || 1} totalPages={totalPages} />
      )}
    </div>
  );
};

export default AdminBlogPage;
