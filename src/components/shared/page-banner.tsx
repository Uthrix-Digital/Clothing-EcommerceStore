import Breadcrumbs, { type Crumb } from '@/components/shared/breadcrumbs';
import { cn } from '@/lib/utils';

// Title at the top of inner pages, as in the design: the breadcrumb trail
// ("Home / Products") over the page's h1 in the display face. Pass
// `as='p'` when the page already has its own h1 (e.g. a product name).
const PageBanner = ({
  title,
  crumbs,
  as: Heading = 'h1',
  className,
}: {
  title: string;
  crumbs: Crumb[];
  as?: 'h1' | 'p';
  className?: string;
}) => {
  return (
    <section className={cn('relative', className)}>
      <div className='wrapper flex flex-col gap-2 !pb-6 !pt-4 md:gap-3 md:!pb-10 md:!pt-6'>
        <Breadcrumbs items={crumbs} className='mx-0 max-w-none !p-0' />
        <Heading className='display-title line-clamp-2 text-[26px] md:text-[34px]'>
          {title}
        </Heading>
      </div>
    </section>
  );
};

export default PageBanner;
