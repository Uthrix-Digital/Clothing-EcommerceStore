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
    <div className='relative flex min-h-dvh w-full items-center justify-center px-4 py-10 pt-safe'>
      {children}
    </div>
  );
}
