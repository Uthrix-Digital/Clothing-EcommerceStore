import { notFound } from 'next/navigation';

// Any path no route matches: render [locale]/not-found.tsx inside the
// store's root layout, in the visitor's language.
export default function CatchAllPage() {
  notFound();
}
