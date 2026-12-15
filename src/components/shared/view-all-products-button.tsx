import { Button } from '@/components/ui/button';
import { Link } from '@/i18n/navigation';

const ViewAllProductsButton = () => {
  return (
    <div className='flex justify-center items-center my-8'>
      <Button
        render={<Link href='/search' />}
        nativeButton={false}
        className='px-8 py-4 text-lg font-semibold'
      >
        View All Products
      </Button>
    </div>
  );
};

export default ViewAllProductsButton;
