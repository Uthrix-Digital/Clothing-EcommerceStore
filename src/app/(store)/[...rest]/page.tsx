import { notFound } from 'next/navigation';

// Any path no route matches: render (store)/not-found.tsx inside the
// store's root layout.
export default function CatchAllPage() {
  notFound();
}
