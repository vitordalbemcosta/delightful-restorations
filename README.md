# Delightful Restorations: website + CMS

Website and admin for a furniture restoration and refinishing studio in Saint Paul, MN. It's her portfolio, inventory and quote-request funnel, and the link behind Facebook Marketplace, Instagram, Google Business Profile and QR codes.

The brand name ("Delightful Restorations", not final), contact details, links and SEO text are all editable in the admin. The code fallback is `BRAND_NAME` in `src/config/defaults.ts`.

**Live site:** https://www.delightfulrestorationsmn.com · **Admin:** `/admin`

## Docs

| Doc | For |
|---|---|
| [ADMIN_GUIDE.md](ADMIN_GUIDE.md) | The owner: adding pieces and photos, marking sold, projects, quote requests, business info |
| [DEPLOYMENT.md](DEPLOYMENT.md) | Vercel, Neon, Blob, domain, email, backups, costs |
| [LOCAL_SEO_SETUP.md](LOCAL_SEO_SETUP.md) | Google Business Profile, Search Console, reviews |
| [DESIGN_RESEARCH.md](DESIGN_RESEARCH.md) | Research and design decisions |
| [BRAND_IDEAS.md](BRAND_IDEAS.md) | Name ideas and a preliminary check |

## Stack

Next.js 16 (App Router), React 19, TypeScript, Payload CMS 3 (inside the same app), PostgreSQL (Neon), Vercel Blob for images, Tailwind CSS 4. Optional: Resend for email alerts, Vercel Analytics or GA4. Tests: Vitest and Playwright.

## Run it locally

Needs Node 22+, pnpm 10 and PostgreSQL 16+.

```bash
pnpm install
cp .env.example .env     # set DATABASE_URL and PAYLOAD_SECRET
pnpm dev                 # http://localhost:3000, admin at /admin
pnpm seed                # optional: labelled demo content (pnpm seed:clear removes it)
```

The first visit to `/admin` asks you to create an admin user.

## Commands

| Command | Does |
|---|---|
| `pnpm dev` | Dev server |
| `pnpm build` / `pnpm start` | Production build / serve |
| `pnpm check` | Lint, typecheck and unit tests |
| `pnpm test:e2e` | Playwright tests (needs a seeded DB; `E2E_CHROME_PATH` to use local Chrome) |
| `pnpm migrate` / `pnpm migrate:create <name>` | Apply / create DB migrations |
| `pnpm generate:types` / `pnpm generate:importmap` | Regenerate after config changes |
| `pnpm generate:qr` | QR code for the site → `public/marketing/` |
| `pnpm create:admin` | Create or reset an admin (`ADMIN_EMAIL`, `ADMIN_PASSWORD`) |

Vercel runs `pnpm vercel-build`, which migrates and then builds.

## Environment

See [.env.example](.env.example). Required: `DATABASE_URL`, `PAYLOAD_SECRET`, `NEXT_PUBLIC_SITE_URL`, plus `BLOB_READ_WRITE_TOKEN` in production. Email and analytics variables are optional.

## Where things live

```
src/app/(frontend)/   Public pages and the form server action (actions.ts)
src/collections/      Pieces, Projects, Services, QuoteRequests, QuotePhotos (private), Testimonials, Media, Users
src/globals/          Business info, Google & sharing, Homepage, Page text
src/components/       UI, plus admin/ (dashboard, Marketplace helper)
src/lib/              Data access, SEO, JSON-LD, form validation, Marketplace text
src/migrations/       Database migrations
src/seed/             Demo content
scripts/ tests/       QR + admin scripts, Vitest + Playwright
```

## Ground rules built in

- Nothing is invented. Address, phone, hours, reviews and services show only when entered and switched on in the admin. The street address is hidden unless enabled.
- Pieces and projects use drafts. Testimonials need both permission and "show on website".
- Customer quote photos are private and never appear on the site.
- Forms have a honeypot, a fill-time check, rate limiting (5 an hour per visitor), validation and upload limits. Every submission is saved, and email is best-effort.
- `/admin`, `/api` and preview deployments are kept out of search engines. Demo content is `noindex`.

## Making changes

Branch from `main`. After changing collections or globals, run `pnpm generate:types` and `pnpm migrate:create <name>`. Run `pnpm check`, open a PR (Vercel builds a preview), then merge to deploy.
