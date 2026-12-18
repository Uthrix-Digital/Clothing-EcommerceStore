# Deployment

Two long-lived environments on Vercel, each with its own Neon database branch.

| | Production | Development (staging) | Local |
|---|---|---|---|
| Git branch | `main` | `development` | `feature/*` |
| Vercel environment | Production | Preview (all branches, incl. `feature/*` previews) | Development (`vercel env pull`) |
| URL | `yourstore.com` | `dev.yourstore.com`, protected | `localhost:3000` |
| Neon branch | `production` (root) | `development` (child of production) | `development` |
| Payments | Cash on delivery only (no payment provider or keys) | same | same |
| Data | real customers | test data | test data |

## Git flow

```
feature/xyz ──PR──▶ development ──release PR──▶ main
                         │                        │
                  deploys to dev            deploys to prod
                  migrates dev DB           migrates prod DB

hotfix/xyz (from main) ──PR──▶ main, then merge main back into development
```

- `main` and `development` are protected: changes only go in by pull request, after **CI** (typecheck, lint,
  tests, migration check) and the **Vercel** deployment check pass.
- `main` only takes PRs from `development` or `hotfix/*`.

## What happens on deploy

Vercel runs `npm run vercel-build`:

1. `prisma generate`
2. `scripts/migrate-on-deploy.mjs`, which runs `prisma migrate deploy` **only** for:
   - Production deployments (production database)
   - Preview deployments of the `development` branch (development database)
   - Any build with `RUN_MIGRATIONS=true`, for when the Neon integration gives each preview its own branch

   Previews of feature branches skip migrations because they share the development database, and
   unmerged migrations must not reach it. A feature preview that needs a new migration will error until
   the migration is merged into `development` (or until per-preview Neon branches are enabled).
3. `next build`. The build prerenders pages against the database, so each environment needs working
   `DATABASE_URL` and `DATABASE_URL_UNPOOLED` values.

## Local development

```powershell
npm run env:pull      # writes development values from Vercel into .env
npm run db:status     # check which migrations are applied
npm run dev
```

`.env` must point at the **development** Neon branch (`NEON_BRANCH=development`). Production database
credentials never live on a laptop. Use the Neon console to inspect production.

### Changing the schema

```powershell
git switch development; git pull; git switch -c feature/wishlist
# edit prisma/schema.prisma
npm run db:migrate -- --name add_wishlist   # creates + applies the migration on the dev DB
```

Rules:
- Only create migrations with `prisma migrate dev`. Never edit one after it has been merged.
- Migrations run *before* the new code goes live, while the old code is still serving traffic. Every
  migration must work with the code currently deployed, so make breaking changes in two steps:
  1. Add the new column or table and ship code that uses it.
  2. Remove the old column in a later release.
- CI fails if `schema.prisma` has changes without a migration.

## Environment variables

Use the **same variable names** in every environment and let Vercel's environment scoping pick the
value. Never invent per-environment names like `PROD_DATABASE_URL`.

### Database URLs

Each Neon branch has its own compute endpoint with two connection strings, so there are four URLs.
Copy them from Neon → **Connect** → pick the branch → toggle **Connection pooling**:

| Variable | Used by | Neon `production` | Neon `development` |
|---|---|---|---|
| `DATABASE_URL` | the app (pooled, PgBouncer) | `ep-prod-…-pooler` host | `ep-dev-…-pooler` host |
| `DATABASE_URL_UNPOOLED` | `prisma migrate deploy` (`directUrl`) | `ep-prod-…` host, no `-pooler` | `ep-dev-…` host, no `-pooler` |

How they map to Vercel environments:

| Vercel environment | Git branches | Database values |
|---|---|---|
| Production | `main` | Neon `production` |
| Preview, **all branches** (leave the Git branch blank) | `development`, `feature/*` | Neon `development` |
| Development (what `npm run env:pull` reads) | local machines | Neon `development` |

Preview must cover all branches, not only `development`: feature previews skip migrations but
`next build` still prerenders against the database, so they need `DATABASE_URL` to build.
`DATABASE_URL_UNPOOLED` is required wherever migrations run (Production and the `development`
preview). Without it `scripts/migrate-on-deploy.mjs` fails the build with
`DATABASE_URL_UNPOOLED is not set for this environment`.

Mark the Production values **Sensitive** in Vercel. Production database URLs never go in `.env`.

Setting them by hand (each command prompts for the value; for `preview`, leave the Git branch blank):

```powershell
vercel env add DATABASE_URL production
vercel env add DATABASE_URL_UNPOOLED production
vercel env add DATABASE_URL preview
vercel env add DATABASE_URL_UNPOOLED preview
vercel env add DATABASE_URL development
vercel env add DATABASE_URL_UNPOOLED development
vercel env ls   # check every variable has Production, Preview and Development values
```

If you use the Vercel ↔ Neon integration instead, let it own these variables. Don't also set them by
hand, because it can overwrite them. Turn off its per-preview branches (see One-time setup).

### Other variables

These must also have **different values** in Production and Preview:

- `BETTER_AUTH_SECRET` (generate with `openssl rand -base64 32`).
- `BETTER_AUTH_URL`, `NEXT_PUBLIC_SERVER_URL`: the environment's public origin (the `dev.` domain for Preview).
- `ENCRYPTION_KEY`: only verifies passwords from before the Better Auth switch. Never change it while those remain.
- `RESEND_API_KEY`, `SENDER_EMAIL`: sign-up needs email verification, so without these nobody can finish signing up. The sender's domain must be verified in Resend.
- `TEXTLK_API_TOKEN`, `TEXTLK_SENDER_ID`: Text.lk SMS for phone verification codes. Until both are set, production hides phone verification on the account page and numbers stay "Not verified" (checkout still works); `next dev` prints the code to the server console.
- `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` (optional; Google sign-in is hidden without them). Use a separate OAuth client per environment. Authorized redirect URI: `<origin>/api/auth/callback/google`. Per-branch preview URLs change on every deploy, so Google sign-in works on the `dev.` domain and production only.
- `FACEBOOK_CLIENT_ID`, `FACEBOOK_CLIENT_SECRET` (optional; Facebook sign-in is hidden without them): the App ID and App Secret of a Meta app (developers.facebook.com → Create app → use case "Authenticate and request data from users with Facebook Login"). In App settings → Basic set the app domain, Privacy Policy URL `<origin>/privacy-policy`, Terms `<origin>/terms-and-conditions` and Data deletion instructions URL `<origin>/privacy-policy#delete-account`. In Facebook Login → Settings add `<origin>/api/auth/callback/facebook` for production and the `dev.` domain as Valid OAuth Redirect URIs. Switch the `email` and `public_profile` permissions to Advanced access, and switch the app to Live once tested (in Development mode only people with a role on the app can sign in). One app can serve both environments.
- `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_ENDPOINT_URL_S3`, `AWS_REGION`: Neon Object Storage (see below). Credentials are scoped to one Neon branch, so Production needs the `production` values and Preview/Development the `development` ones.
- `NEXT_FB_PIXEL_ID` (optional): the Meta Pixel ID (Events Manager → Data sources). Without it the pixel and the cookie banner are off. Set it for Production; set it for Preview only to test with Meta's Test Events tool. It is inlined at build time, so redeploy after changing it.
- `NEXT_GA_MEASUREMENT_ID` (optional): the Google Analytics 4 Measurement ID (`G-…`, Admin → Data streams → web stream). Without it GA is off; with it or the pixel set, the cookie banner shows. Same as the pixel: set it for Production, inlined at build time (redeploy after changing it), and listed in `env` in `next.config.ts`. Keep the data stream's Enhanced measurement "page changes based on browser history events" on: GA counts App Router page views that way.
- `NEXT_GTM_ID` (optional): the Google Tag Manager container ID (`GTM-…`). Loads the container only after the visitor accepts the cookie banner (not in `<head>` on every page as Google's snippet does). Store events reach it as GA4 ecommerce dataLayer events (`add_to_cart`, `purchase`…). If GA4 is a tag in the container, leave `NEXT_GA_MEASUREMENT_ID` unset or every hit counts twice. Use a History Change trigger (or the GA4 tag's Enhanced measurement) for page views. Listed in `env` in `next.config.ts`; redeploy after changing it.
- `NEXT_PUBLIC_SERVER_URL` must be the real domain in Production: the sitemap, robots.txt, canonical links, JSON-LD and llms.txt all build absolute URLs from it (`siteConfig.url`). Only the Production deployment is indexable (`VERCEL_ENV=production`); previews serve a blocking robots.txt and noindex.
- `GOOGLE_SITE_VERIFICATION`, `BING_SITE_VERIFICATION` (optional): the content value of the HTML-tag verification method in Google Search Console and Bing Webmaster Tools. After verifying, submit `<origin>/sitemap.xml` in both.
- `INDEXNOW_KEY` (optional, Production only): any 8-128 letters, digits or dashes (`openssl rand -hex 16`). Product create/edit/delete then pings IndexNow (Bing, Yandex…); the key is served at `/indexnow-key.txt`.

### Object storage (product images)

Product images and banners live in the private `uploads` bucket in Neon Object Storage, declared in
`neon.ts`. Buckets branch with the database, so each Neon branch has its own copy of the files.

- Admins upload through `uploadProductImage` (`features/products/actions.ts`). Objects are stored
  under `products/<uuid>.<ext>`, and the database keeps the app path `/api/files/products/...`.
- `app/api/files/[...key]/route.ts` streams objects under `products/` with an immutable
  `Cache-Control`. `next/image` and the CDN cache them. Other prefixes are never served, so the
  bucket can also hold private files.
- To create the bucket on a branch and get its variables, run `neon deploy` with that branch linked.
  It writes the `AWS_*` values into `.env`. Copy them into the matching Vercel environment.
- Images from the UploadThing era move over with `scripts/migrate-uploadthing.mjs`. Run it once per
  branch, first as a dry run and then with `--apply`. Remove the `utfs.io` / `*.ufs.sh` entries from
  `next.config.ts` once no branch has those URLs left.

The app no longer reads any `STRIPE_*`, `PAYPAL_*`, `PAYMENT_METHODS` or `DEFAULT_PAYMENT_METHOD`
variables. The store accepts cash on delivery only, and the payment methods list is fixed in
`src/config/constants.ts`.

`NEXTAUTH_SECRET`, `NEXTAUTH_URL`, `NEXTAUTH_URL_INTERNAL` and `AUTH_TRUST_HOST` are no longer needed once `BETTER_AUTH_SECRET` and `BETTER_AUTH_URL` are set.

## One-time setup (dashboards)

**Neon**
1. Rename the root branch to `production` and set it as the default. Turn on point-in-time restore.
2. Create a `development` branch from `production`, then replace its customer data with test data
   (through the app or Prisma Studio) rather than keeping real customer data in it.
3. On the `development` branch, go to **Roles** and reset the password of `neondb_owner` (or create a
   separate role such as `app_dev`). A child branch copies its parent's roles *with their passwords*, so
   otherwise the development URL also works against the production host.

**Vercel**
1. Settings → Git: production branch is `main`.
2. Neon integration: turn off automatic branch-per-preview (or set its parent to `development` and add
   `RUN_MIGRATIONS=true` to Preview).
3. Environment Variables: Production gets the production values. Preview (all branches) and
   Development get the development values. See [Database URLs](#database-urls).
4. Domains: assign `dev.yourstore.com` to the `development` branch. Turn on Deployment Protection for
   previews.

**GitHub**: add branch protection for `main` and `development`, requiring the `CI` and Vercel checks.

## Rotating database credentials

If a connection string leaks: reset that branch's role password in Neon, update both its URLs in the
matching Vercel environment(s), redeploy, and run `npm run env:pull` again if it was the development branch.

## Rollback

- Code: Vercel → Deployments → Instant Rollback to the previous production deployment.
- Data: in Neon, restore the `production` branch to a point in time just before the bad migration
  (or create a branch at that time and compare first).
