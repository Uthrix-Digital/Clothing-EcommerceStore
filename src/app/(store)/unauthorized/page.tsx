import { Button } from '@/components/ui/button';
import { Metadata } from 'next';
import Link from 'next/link';

export async function generateMetadata(): Promise<Metadata> {
  return { title: 'Unauthorized access' };
}

export default async function UnauthorizedPage() {
  return (
    <div className='container mx-auto flex h-[calc(100vh-200px)] flex-col items-center justify-center space-y-4'>
      <h1 className='h1-bold text-4xl'>Unauthorized access</h1>
      <p className='text-muted-foreground'>You do not have permission to access this page.</p>
      <Button render={<Link href='/' />} nativeButton={false}>
        Return home
      </Button>
    </div>
  );
}
