# Mobile app (PWA) plan

Goal: on phones, Ritazzo should look and feel like an installed app (home-screen
icon, full-screen, bottom tab bar, sticky actions, offline fallback). On tablet and
desktop the site stays exactly as it is today.

Reference: https://nextjs.org/docs/app/guides/progressive-web-apps

## Guiding decisions

1. **"Mobile only" is decided by CSS, never by user-agent sniffing.** Reading
   `headers()`/`userAgent()` in layouts would make every storefront page dynamic,
   break caching, and cause hydration mismatches on rotation or resize. Every
   mobile-only piece is `md:hidden` (phones are `< 768px`). Desktop markup is untouched.
2. **A `standalone:` Tailwind variant** (`@media (display-mode: standalone)`) for
   things that only make sense once installed: safe-area padding, a slimmer footer,
   no "install the app" banner.
3. **One codebase, one set of routes.** No `/m/*` routes and no separate mobile app.
   Mobile chrome is added to the existing `(storefront)` and `(account)` layouts.
   `(checkout)` gets a focused mobile layout. `(admin)` and `(auth)` are left alone.
4. **The service worker never caches personalised data.** No HTML, RSC payloads,
   server actions (POST), `/api/auth/*` or bag/order pages. It precaches only an
   offline page plus static assets. Stale bag counts or another user's session in
   the cache would be worse than no offline support.
5. **Frontend only for phases 1 to 4.** Push notifications (phase 5) need a DB table
   and hook into `transitionOrderStatus`, so they are a separate, later decision.

## Phase 1: PWA foundation (installable) (done)

As built: icons are a stacked "Koko / Kids" crop of the wordmark
(`scripts/generate-pwa-icons.mjs`), the theme colour lives in `src/config/pwa.ts`,
and public `/icons` + `/images` are stale-while-revalidate (they aren't
content-hashed), with only `/_next/static` cache-first. Verified on
`next start`: the manifest and worker register, and with the server stopped a
navigation shows the styled `/offline` page.

| File | Change |
| --- | --- |
| `src/app/manifest.ts` | `MetadataRoute.Manifest`: `name`/`short_name`/`description` from `siteConfig`, `id: '/'`, `start_url: '/?source=pwa'`, `scope: '/'`, `display: 'standalone'`, `orientation: 'portrait'`, `background_color: '#ffffff'`, `theme_color: '#0F83B2'` (brand.blue), icons 192/512 (`purpose: 'any'`) + 512 maskable, `shortcuts` (Shop, Bag, My orders). |
| `public/icons/` | `icon-192.png`, `icon-512.png`, `icon-maskable-512.png` (logo on a solid background with a 20% safe zone), `badge-72.png` (monochrome, for push later). |
| `src/app/apple-icon.png` | 180×180 apple-touch-icon (Next file convention). |
| `src/app/layout.tsx` | `export const viewport: Viewport = { themeColor: '#0F83B2', viewportFit: 'cover' }`. Add `metadata.appleWebApp = { capable: true, title: siteConfig.name, statusBarStyle: 'default' }` and `applicationName`. Do **not** set `maximumScale: 1` (it blocks pinch zoom, an accessibility problem). |
| `public/sw.js` | Hand-written, about 60 lines. `install` precaches `/offline` and the logo. `fetch` does network-first for navigations and falls back to `/offline` on failure. Static `/_next/static/*` and `/images/*` are cache-first. Everything else passes through. `skipWaiting` + `clients.claim`, plus a versioned cache name that deletes old caches on `activate`. |
| `src/components/pwa/register-sw.tsx` | Client component. Registers `/sw.js` in production only (`process.env.NODE_ENV === 'production'`), so dev HMR is never served from cache. Mounted in the root layout. |
| `next.config.ts` | `headers()`: `/sw.js` gets `Cache-Control: no-cache, no-store, must-revalidate`, `Content-Type: application/javascript; charset=utf-8` and a CSP `default-src 'self'; script-src 'self'`. Add site-wide `X-Content-Type-Options: nosniff` and `Referrer-Policy: strict-origin-when-cross-origin`. |
| `src/app/offline/page.tsx` | A static page (logo, "You're offline", retry button) with no DB and no session reads, so it can be precached. |

`proxy.ts` needs no change: its matcher already skips paths with a dot
(`/sw.js`, `/manifest.webmanifest`, `/icons/*`).

Why not Serwist yet: the docs recommend it for full offline caching. We want an
offline fallback only, and a hand-written worker is easier to audit for the
"never cache personal data" rule. Revisit if we want cached product browsing.

## Phase 2: Mobile app shell (phones only, `< md`) (done)

As built: a tab bar (Home, Shop, Categories, Bag with a badge, Account or
Sign in), a sticky compact app bar with a search sheet, and the toolbar
reduced to the shipping offer. Product pages have a swipe gallery with dots
and a sticky buy bar; the bag has a sticky checkout bar. The shop has
two-column grids and a Filters bottom sheet. Checkout has no tab bar or
footer, 16px inputs, 48px buttons and compact steps. Not done from the list
below: footer accordion (the footer is short enough), `navigator.share`,
horizontal snap rows on home, and a row-list account layout (the account
page's own responsive layout was kept).

**Tailwind:** add the variant in `tailwind.config.ts` with
`plugin(({ addVariant }) => addVariant('standalone', '@media (display-mode: standalone)'))`.
Do not put it in `screens`, which would change `container` and the breakpoint order.

**globals.css (base, mobile-scoped where noted):**
- `-webkit-tap-highlight-color: transparent` and `touch-action: manipulation` (removes the 300 ms tap delay) on interactive elements.
- Inputs at `font-size: 16px` below `md`, so iOS does not zoom into fields (shadcn `Input` is `text-sm` on mobile today).
- Utilities `pt-safe`, `pb-safe` and `pb-tabbar` (tab bar height plus `env(safe-area-inset-bottom)`).
- `min-h-dvh` in place of `min-h-screen` in layouts, so the mobile URL bar does not cause a jump.

**New components (`src/components/mobile/`):**
- `mobile-tab-bar.tsx` (client, `md:hidden`, `fixed bottom-0`, `pb-safe`) has five tabs: **Home** `/`, **Shop** `/search`, **Categories** (opens the existing `CategoryDrawer`), **Bag** `/bag` with a count badge, and **Account** (`/user/profile`, or `/sign-in` when signed out). The active state comes from `usePathname()`.
- `mobile-tab-bar-server.tsx` is the server wrapper. It reads `getMyBag()` and `getSession()` (both already per-request cached) and passes `bagCount` and `signedIn` down as props.
- Mounted in `(storefront)/layout.tsx` and `(account)/user/layout.tsx`. `<main>` gets `pb-tabbar md:pb-0`.

**Header on phones (`components/layout/header`):**
- The header becomes `sticky top-0 z-40 pt-safe` below `md`, with logo height 44px.
- The toolbar wave collapses to one short line below `md`, or is hidden in `standalone`.
- The Bag icon and menu button are hidden below `md` (the tab bar covers them). A search icon opens a full-width search sheet instead.
- `xl` and `md` behaviour above 768px is unchanged.

**Footer:** below `md`, link groups become an accordion and the 48-unit bottom padding
and background art shrink. Under `standalone`, show only the legal line (it is an
app, so the tab bar is the navigation).

**Toaster:** move it above the tab bar on mobile (`bottom-[calc(var(--tabbar-h)+env(safe-area-inset-bottom))]`).

**Page-level mobile polish:**
| Page | Mobile change |
| --- | --- |
| Home | Product carousels become horizontal snap-scroll rows (`snap-x`, `overflow-x-auto`). The hero uses the existing mobile image. |
| Search / Shop | Filters move into a bottom drawer (vaul is already installed). The grid is two columns. A sort chip row scrolls horizontally. |
| Product `/product/[slug]` | The gallery is a swipeable embla carousel with dots. A **sticky "Add to bag" bar** with price sits above the tab bar. The share row is replaced by `navigator.share()` where it is supported. |
| Bag `/bag` | `bag-table` becomes stacked item cards below `md`. A sticky "Checkout · Rs X" bar is pinned above the tab bar. |
| Checkout `(checkout)` | **No tab bar** (focused flow). A compact step indicator, a sticky primary button with `pb-safe`, and correct `autoComplete` / `inputMode` / `enterKeyHint` on address fields. |
| Account `/user/profile` | Its sections become a list of rows that open each section. Orders show as cards. |

Admin stays desktop-first and out of scope. It still works on phones as it does today.

## Phase 3: Install experience (phones only) (done)

As built: `src/features/pwa/` holds `install.ts` (pure rules, unit tested),
`install-store.ts` (catches `beforeinstallprompt` from the root layout and
records add-to-bag interest), and `components/install-prompt.tsx` (the
banner plus the iOS steps sheet, mounted in the storefront layout only). The
banner is also hidden on `/product/*` and `/bag`, where the sticky action bars
are. Declining the browser prompt counts as a dismissal.

`src/components/pwa/install-prompt.tsx` (client, `md:hidden`, hidden when
`display-mode: standalone`):
- **Android/Chromium:** capture `beforeinstallprompt`, `preventDefault()`, and show a small dismissible banner ("Get the Ritazzo app") with an Install button that calls `prompt()`.
- **iOS Safari:** no API exists. Show a one-time sheet: "Tap Share, then Add to Home Screen".
- **When:** not on the first page view. Show it after the second visit or after the first add-to-bag, and never during checkout. Remember dismissal for 30 days in `localStorage`.
- The Next.js docs advise against a custom install button because it does not work on iOS. That is why the iOS path is instructions only, and the browser's own prompt still works.

## Phase 4: Offline and connectivity (done)

As built: `experimental.useOffline` is on. `features/pwa/use-offline.ts`
(`useIsOffline`) wraps `useOffline` from `next/offline`. `OfflineBanner` in the
root layout shows a top notice on every page and screen size. Place order is
disabled while offline and now uses `useTransition`; the old `useFormStatus`
never reported pending under `onSubmit`, so the button could be tapped twice.
It also shows a toast on failure. Verified: going offline shows the banner,
a tap on a tab while offline is held, and it completes once back online.

- `/offline` fallback from phase 1.
- An offline banner via Next 16's experimental `useOffline` hook
  (`experimental.useOffline` in `next.config.ts`), which also retries failed
  navigations and server actions. Disable "Place order" while offline.
- Because `useOffline` is experimental, wrap it in one `features/pwa/use-online.ts`
  hook so it can be swapped for `navigator.onLine` + `online`/`offline` events.

## Phase 5 (later, needs your go-ahead): push notifications

Order updates ("Your order was confirmed / delivered") on PAID and DELIVERED:
- `PushSubscription` model (userId, endpoint, keys, createdAt) plus a migration.
- `features/pwa/actions.ts` (subscribe/unsubscribe, requires `requireUser()`) and
  `features/pwa/service.ts` (`server-only`, `web-push` with VAPID keys
  `NEXT_PUBLIC_VAPID_PUBLIC_KEY` / `VAPID_PRIVATE_KEY` in Vercel env).
- Called from `transitionOrderStatus` next to the receipt email. Failures are logged and never block the transition. Delete subscriptions on a 404/410 response.
- `push` and `notificationclick` handlers in `sw.js`, which open `/order/<id>`.
- iOS gets push only from 16.4, and only when installed to the home screen.

## Known gotchas

- **iOS installed apps have their own cookie jar.** A user signed in in Safari is
  signed out in the installed app. Email-verification and password-reset links open
  in Safari, not the app, so after verifying, the user must sign in once inside the
  app. Add a line of copy on `/verify-email` ("Using the app? Open it and sign in").
- `BETTER_AUTH_URL` must match the origin. When testing with
  `next dev --experimental-https`, set it to `https://localhost:3000`.
- The service worker is scoped to `/`, so it also controls `/admin`. The
  pass-through rule keeps admin unaffected. Do not add admin routes to the cache.
- Bump the cache version in `sw.js` on every change to it. The `no-store` header
  makes browsers pick up the new worker.
- Fixed bars plus vaul drawers: drawers already portal above everything, so give the tab bar `z-40` (below the drawer and sheet `z-50`).
- External links (WhatsApp, socials, the contact `mailto:`) leave the app, which is expected.

## Testing

- Desktop regression: at ≥ 768px every page must look identical to today. Compare screenshots before and after.
- Chrome DevTools: Application → Manifest (no errors, installable), Service Workers, and the Offline checkbox. Run Lighthouse PWA/best-practices on `/`.
- Local HTTPS: `next dev --experimental-https` from PowerShell (Node 24). The service worker registers only in production builds, so also test `npm run build && npm start`.
- Real devices: Vercel preview (`development` branch / `dev.` domain). On Android Chrome, use install, offline and the tab bar. On iOS Safari, use Add to Home Screen, safe areas on a notched phone, and the sign-in flow inside the app.

## Delivery order (one PR each into `development`)

1. Phase 1 (manifest, icons, viewport, `sw.js`, offline page, headers).
2. Phase 2a (Tailwind variant, base CSS, tab bar, mobile header, footer, toaster).
3. Phase 2b (page polish: product, bag, checkout, search, account).
4. Phases 3 and 4 (install prompt, offline banner).
5. Phase 5 only if approved.

## Open decisions (defaults in bold)

- Breakpoint: **phones only (< 768px)**, or phones and tablets (< 1280px, matching the current `xl` nav switch)?
- Offline: **fallback page only**, or cached product browsing with Serwist?
- Push notifications: **later**, or include now?
- App icon: **generate from `public/images/brand/logo.svg`**, or will you supply a square icon?
