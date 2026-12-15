import Link from 'next/link';
import { DEFAULT_LOCALE, LOCALE_TAGS } from '@/i18n/locales';
import { quicksand } from '@/lib/fonts';

// Only reached for requests outside the store and admin layouts (the store's
// own 404 is app/[locale]/not-found.tsx). It needs its own <html>.
export default function RootNotFound() {
  return (
    <html lang={LOCALE_TAGS[DEFAULT_LOCALE]}>
      <body
        className={`${quicksand.variable} flex min-h-dvh items-center justify-center font-sans`}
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
