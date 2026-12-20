import Image from 'next/image';
import Link from 'next/link';

// Logo with the store name and "Admin" label below it, at the top of the
// sidebar and the mobile sheet
const AdminBrand = () => (
  <Link
    href='/admin/overview'
    className='flex flex-col items-center gap-2 px-3 text-center'
  >
    <Image
      src='/images/brand/logo.svg'
      width={830}
      height={850}
      alt=''
      className='h-20 w-auto'
    />
    <span className='flex flex-col leading-tight'>
      <span className='text-sm font-bold'>Ritazzo-store</span>
      <span className='text-xs text-muted-foreground'>Admin</span>
    </span>
  </Link>
);

export default AdminBrand;
