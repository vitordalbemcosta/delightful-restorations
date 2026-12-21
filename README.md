# Furniture restoration studio: website + CMS

The website and content management system for a small furniture restoration and refinishing studio in Saint Paul, Minnesota, serving the Twin Cities. The owner restores vintage furniture to resell and takes restoration work from homeowners, vintage shops, dealers and designers.

The site is her portfolio, her inventory, her quote-request funnel and her professional presence. It's also where Facebook Marketplace, Instagram, Google Business Profile and QR codes point.

**Working brand name:** "Delightful Restorations". It's not final, and the name, contact details, domain, social links, service areas and SEO defaults are all editable in the admin (Business info / Google & sharing). The fallback lives in one constant, `src/config/defaults.ts → BRAND_NAME`.

| Doc | What's in it |
|---|---|
| [ADMIN_GUIDE.md](ADMIN_GUIDE.md) | For the owner: adding pieces, marking sold, projects, homepage, quote requests, business info, Facebook links |
| [DEPLOYMENT.md](DEPLOYMENT.md) | GitHub → Vercel → Neon → Blob → domain, migrations, backups, QR codes, free-tier notes |
| [LOCAL_SEO_SETUP.md](LOCAL_SEO_SETUP.md) | Google Business Profile, Search Console, sitemap and reviews |
| [DESIGN_RESEARCH.md](DESIGN_RESEARCH.md) | Competitor research and the design decisions that followed |
| [BRAND_IDEAS.md](BRAND_IDEAS.md) | About 20 name ideas plus a preliminary sanity check (not legal clearance) |

## Stack

- **Next.js 16** (App Router, React Server Components, ISR) with **React 19** and **TypeScript** (strict)
- **Payload CMS 3.97**, self-hosted inside the same Next.js app at `/admin`
- **PostgreSQL** via `@payloadcms/db-postgres` (Neon in production)
- **Vercel Blob** via `@payloadcms/storage-vercel-blob` (local disk in development)
- **Tailwind CSS 4**, `next/font` (Instrument Serif + Inter), `next/image`
- Optional: **Resend** for email notifications, **GA4** or **Vercel Web Analytics**
- Tests: **Vitest** (unit) and **Playwright** (end-to-end, mobile + desktop)

There's no e-commerce, no cart, no customer accounts: just "see the work → trust it → get in touch".

## Local setup

Requirements: Node 22.23+ (or 24.22+), pnpm 10, and PostgreSQL 16+ (local, Docker or a free Neon branch).

```bash
pnpm install
cp .env.example .env            # then edit DATABASE_URL and PAYLOAD_SECRET
createdb studio                 # if using a local Postgres
pnpm dev                        # http://localhost:3000 (site) and /admin (CMS)
```

On first visit to `/admin` you'll be asked to create the first admin user. To load clearly-labelled demo content:

```bash
SEED_SHOW_SERVICES=1 pnpm seed  # example pieces, projects, services and placeholder photos
pnpm seed:clear                 # remove all of it
```

## Commands

| Command | What it does |
|---|---|
| `pnpm dev` | Dev server (site + admin) |
| `pnpm build` / `pnpm start` | Production build / serve |
| `pnpm vercel-build` | `pnpm migrate && pnpm build` (used by Vercel automatically) |
| `pnpm lint` | ESLint (Next core-web-vitals + TypeScript rules) |
| `pnpm typecheck` | `tsc --noEmit` |
| `pnpm format` | Prettier |
| `pnpm test:int` | Unit tests (validation, JSON-LD, Marketplace helper, slugs) |
| `pnpm test:e2e` | Playwright smoke tests (needs a running DB, ideally seeded) |
| `pnpm check` | lint + typecheck + unit tests |
| `pnpm seed` / `pnpm seed:clear` | Add / remove demo content |
| `pnpm generate:qr` | QR code (SVG + PNG) for the site URL → `public/marketing/` |
| `pnpm migrate` / `pnpm migrate:create <name>` | Apply / create database migrations |
| `pnpm generate:types` / `pnpm generate:importmap` | Regenerate Payload types / admin import map after config changes |
| `pnpm create:admin` | Create or reset an admin from the CLI (`ADMIN_EMAIL`, `ADMIN_PASSWORD`) |

If Playwright's bundled browser isn't installed, point it at a local Chrome: `E2E_CHROME_PATH=/usr/bin/google-chrome pnpm test:e2e`.

## Project structure

```
src/
  app/
    (frontend)/                 Public website (its own root layout)
      page.tsx                  Home
      available-pieces/         Inventory + [slug] piece pages
      portfolio/                Before & after projects + [slug]
      restoration/ trade/ about/ request-a-quote/ contact/ privacy/
      actions.ts                Server action for all forms (validation, rate limit, storage)
      [...notFound]/            Catch-all → styled 404
      globals.css               Tailwind theme (palette, type, before/after slider styles)
    (payload)/                  Payload admin + REST API (generated, don't edit)
    sitemap.ts robots.ts icon.tsx apple-icon.tsx
  collections/                  Pieces, Projects, Services, QuoteRequests, QuotePhotos (private),
                                Testimonials, Media, Users
  globals/                      SiteSettings ("Business info"), SeoSettings ("Google & sharing"),
                                Homepage, PageText. Default copy lives here.
  components/                   Container, Header, MobileNav, Footer, Button, SectionHeading,
                                PieceCard, ProjectCard, BeforeAfter, Gallery, QuoteForm,
                                StatusBadge, RichText, MediaImage, JsonLd, Breadcrumbs, Analytics…
    admin/                      Admin-only UI: dashboard Welcome, Marketplace listing helper
  lib/
    data.ts                     All CMS reads (cached, with safe fallbacks)
    seo.ts                      Metadata builder (titles, canonical, OG/Twitter)
    jsonld.ts                   LocalBusiness / WebSite / Product / BreadcrumbList builders
    inquiry.ts                  Pure form validation + bot checks (unit-tested)
    marketplace.ts              Builds Marketplace listing text from a piece
    analytics.ts                Optional event tracking
  fields/ access/ hooks/        Shared field configs, access rules, revalidation + email hooks
  config/                       BRAND_NAME default, furniture types
  migrations/                   Production database migrations
  seed/                         Demo content + labelled placeholder image generator
scripts/                        generate-qr.ts, create-admin.ts
tests/                          int/ (Vitest), e2e/ (Playwright)
```

## Environment variables

All documented in [.env.example](.env.example). In short:

| Variable | Needed |
|---|---|
| `DATABASE_URL` | always |
| `PAYLOAD_SECRET` | always (`openssl rand -hex 32`) |
| `NEXT_PUBLIC_SITE_URL` | always (canonical URLs, sitemap, QR) |
| `BLOB_READ_WRITE_TOKEN` | production (Vercel Blob) |
| `RESEND_API_KEY`, `EMAIL_FROM`, `EMAIL_FROM_NAME`, `NOTIFY_EMAIL` | optional email notifications |
| `NEXT_PUBLIC_GA_MEASUREMENT_ID`, `NEXT_PUBLIC_VERCEL_ANALYTICS` | optional analytics |

## How things work

- **Content rules.** Pieces and projects use drafts, so only published items are public. Services only show when the owner ticks "I offer this". Testimonials only show when both "permission confirmed" and "show on website" are ticked. Demo content is `noindex`, left out of the sitemap and never emits Product structured data.
- **Sold pieces** stay live and are marked SOLD. The CTA becomes "Interested in something similar?" and leads to the quote form.
- **Caching.** Pages are statically generated with ISR (1 hour), and saving in the admin revalidates the affected pages immediately via Payload hooks.
- **Images.** Payload generates thumbnail, card, medium, large and OG sizes (WebP), and originals are capped at 2400px. `next/image` serves AVIF/WebP with responsive `sizes` and blur placeholders created at upload time.
- **Forms.** One server action handles quote, trade, piece and contact inquiries. Protection: honeypot, a minimum fill time, an in-memory limit plus a durable per-IP-hash limit of 5 an hour, field validation and sanitising, up to 5 photos that are shrunk in the browser (fits Vercel's 4.5 MB request limit, strips EXIF), and server-side type and size checks. Submissions are always stored, and email is best-effort.
- **SEO.** Per-page titles and descriptions (overridable per item in the CMS), canonical URLs, Open Graph and Twitter cards, semantic headings, breadcrumbs, `sitemap.xml`, `robots.txt` (admin/api blocked, previews fully blocked), and JSON-LD: LocalBusiness (with OfferCatalog of confirmed services, areaServed and sameAs, and only real data), WebSite, BreadcrumbList, and Product for priced pieces. There are no fake ratings, reviews, hours or coordinates.
- **Accessibility.** Skip link, visible focus rings, labelled form fields with inline errors and `aria-invalid`, live regions for status, a keyboard- and screen-reader-operable before/after slider (native range input plus Before/Compare/After buttons), reduced-motion support, and AA contrast (a darker olive is used for small text).

## Development workflow

1. Branch from `main`.
2. When you change collections or globals: `pnpm generate:types`, then `pnpm generate:importmap` if admin components changed, then `pnpm migrate:create <name>`.
3. `pnpm check`, then `pnpm test:e2e` against a seeded local DB.
4. Open a PR. Vercel creates a preview deployment, which is not indexed.
5. Merge to `main` and production deploys, running migrations first.

## Verified

As of the initial build: lint ✓, typecheck ✓, 10 unit tests ✓, 38 Playwright tests ✓ (mobile 390px and desktop 1440px), production build ✓, and migrations apply cleanly to an empty database ✓. Lighthouse (mobile, local production build): Performance 97–100, Accessibility 96–100, Best Practices 96, SEO 100. Demo pages score lower on SEO on purpose because they're `noindex`.
