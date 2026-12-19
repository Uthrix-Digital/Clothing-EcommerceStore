// Shared by the server header and the client nav links. Keep it out of the
// 'use client' file: a server component importing a value from there gets a
// client reference, not the string.
export const navLinkClass =
  'whitespace-nowrap py-2 text-[15px] font-medium tracking-[0.06em] text-brand-ink transition-opacity [font-stretch:112%] hover:opacity-60 aria-[current=page]:underline aria-[current=page]:underline-offset-8';

// Round black icon button in the header (watchlist, account, search, menu
// on phones), from the Figma design
export const headerIconClass =
  'relative inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-brand-ink text-white transition-colors hover:bg-black focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 md:size-[50px]';

// Plain icon button (the hamburger): no circle
export const headerPlainIconClass =
  'relative inline-flex size-10 shrink-0 items-center justify-center text-brand-ink transition-opacity hover:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring';

// Count bubble on a header icon
export const headerBadgeClass =
  'absolute -right-1 -top-1 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-brand-accent px-1 text-[10px] font-semibold leading-none text-white ring-2 ring-[#F1F1EF]';
