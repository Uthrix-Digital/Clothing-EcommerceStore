import Link from 'next/link';
import { archivo } from '@/lib/fonts';

// Only reached for requests outside the store and admin layouts (the store's
// own 404 is app/(store)/not-found.tsx). It needs its own <html>.
export default function RootNotFound() {
  return (
    <html lang='en-LK'>
      <body
        className={`${archivo.variable} flex min-h-dvh items-center justify-center font-sans`}
      >
        <main className='space-y-3 text-center'>
          <h1 className='text-2xl font-bold'>Page not found</h1>
          <Link href='/' className='text-brand-teal underline'>
            Go to the home page
          </Link>
        </main>
      </body>
    </html>
  );
}
