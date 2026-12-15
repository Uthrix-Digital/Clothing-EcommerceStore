import type { Metadata } from 'next';
import { noIndex } from '@/lib/metadata';

// Sign-in, sign-up and reset pages have nothing to share or rank.
export const metadata: Metadata = { robots: noIndex };

export default function AuthLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className='relative isolate flex min-h-dvh w-full items-center justify-center overflow-hidden bg-brand-teal-soft px-4 py-10 pt-safe'>
      <div
        aria-hidden='true'
        className='absolute -left-24 -top-24 -z-10 size-80 rounded-full bg-brand-teal-bright/15'
      />
      <div
        aria-hidden='true'
        className='absolute -bottom-28 -right-20 -z-10 size-96 rounded-full bg-brand-yellow/20'
      />
      {children}
    </div>
  );
}
