# Deployment

GitHub → Vercel (website + admin) → Neon (Postgres database) → Vercel Blob (photos) → your custom domain.

All of these have free tiers. **Read the cost note first.**

---

## ⚠ Cost note: Vercel's free plan and commercial use (checked December 2026)

- **Neon Free:** 1 GB storage per project, 100 compute-hours a month, scales to zero after 5 minutes idle, 5 GB egress a month, and 6 hours of point-in-time restore. That's plenty for this site. ([Neon free plan](https://neon.com/docs/introduction/free-plan))
- **Vercel Blob (Hobby):** 1 GB storage, 10 GB transfer, 10,000 simple and 2,000 advanced operations a month. If a limit is exceeded, Blob is **paused for 30 days**; you're not charged. ([Blob pricing](https://vercel.com/docs/vercel-blob/usage-and-pricing))
- **Vercel Hobby (free) plan:** Vercel's fair-use rules restrict Hobby to **personal, non-commercial** use, and Vercel staff have said a site promoting commercial services falls under commercial usage. ([fair use guidelines](https://vercel.com/docs/limits/fair-use-guidelines), [Vercel community answer](https://community.vercel.com/t/fair-use-of-the-hobby-plan/2725/2))

**What this means for you:**
1. **Simplest and fully compliant:** Vercel **Pro** at about $20/month. Everything below works as written.
2. **Closest $0 alternative:** the code is not tied to Vercel. It's a standard Next.js app with a Postgres database. **Netlify's Free plan** (300 credits a month, hard limit) runs Next.js and Payload (see [Netlify's Payload guide](https://developers.netlify.com/guides/deploy-payload-cms-3-to-netlify)). Keep Neon for the database. For photos, use an S3-compatible bucket such as **Cloudflare R2** (10 GB free) by swapping `@payloadcms/storage-vercel-blob` for `@payloadcms/storage-s3` in `src/payload.config.ts`. That's about a 15-line change, and the other env vars stay the same.
3. You can deploy on Hobby to *preview and review* the site before launch, then upgrade or move before you start promoting it.

The rest of this guide assumes Vercel.

---

## 0. Push the code to GitHub

The repository is private. If you're starting from a copy of the code:

```bash
git init && git add -A && git commit -m "Initial site"
git remote add origin git@github.com:YOUR-USER/YOUR-REPO.git
git push -u origin main
```

`.env` is git-ignored. Never commit secrets.

## 1. Create the database (Neon)

**Option A: through Vercel (easiest).** After step 4 creates the project, open **Vercel → Project → Storage → Create Database → Neon (Postgres)**, choose the free plan and a US region close to Minnesota (for example, `us-east-2`, Ohio), and connect it to the project. Vercel adds `DATABASE_URL` for you.

**Option B: directly at Neon.**
1. Sign up at [neon.com](https://neon.com), then **New project**, using Postgres 16 or newer and a US East region.
2. On the dashboard, choose **Connect**, pick the **pooled** connection string (the host contains `-pooler`) and copy it.
3. In Vercel, add it as the `DATABASE_URL` environment variable (step 3).

## 2. Create media storage (Vercel Blob)

**Vercel → Project → Storage → Create → Blob**, name it (for example `site-media`) and connect it to the project for all environments. Vercel adds `BLOB_READ_WRITE_TOKEN` automatically.

Photos uploaded in the admin go straight from the browser to Blob, so large phone photos work. Customer quote photos are stored under a `private/` prefix with random, unguessable file names and are only reachable through the logged-in admin. See "Privacy notes" below.

## 3. Environment variables

**Vercel → Project → Settings → Environment Variables.** Add these for **Production** (and Preview if you use previews):

| Variable | Required | Value |
|---|---|---|
| `DATABASE_URL` | ✅ | Neon pooled connection string (added automatically by the integration) |
| `PAYLOAD_SECRET` | ✅ | Run `openssl rand -hex 32` and paste the result. Keep it secret. |
| `NEXT_PUBLIC_SITE_URL` | ✅ | `https://your-project.vercel.app` for now, your real domain later |
| `BLOB_READ_WRITE_TOKEN` | ✅ | Added automatically by Blob |
| `RESEND_API_KEY` | optional | From [resend.com](https://resend.com) → API Keys |
| `EMAIL_FROM` | optional | e.g. `website@yourdomain.com` (a domain verified in Resend) |
| `EMAIL_FROM_NAME` | optional | e.g. your business name |
| `NOTIFY_EMAIL` | optional | Who gets new quote request alerts. Separate several addresses with commas |
| `NEXT_PUBLIC_GA_MEASUREMENT_ID` | optional | `G-XXXXXXX` from Google Analytics 4 |
| `NEXT_PUBLIC_VERCEL_ANALYTICS` | optional | `1`, after enabling Web Analytics in the Vercel dashboard |

See `.env.example` for notes on each. Email is optional: without it, quote requests are still saved in the admin.

## 4. Deploy on Vercel

1. [vercel.com/new](https://vercel.com/new), then **Import** the GitHub repository.
2. Framework: **Next.js** (auto-detected). Root directory: `/`.
3. **Build command:** leave the default. The repo's `vercel-build` script runs first, applies database migrations, then builds (`pnpm migrate && pnpm build`). If you'd rather be explicit, set the Build Command to `pnpm vercel-build`.
4. Install command: `pnpm install` (auto-detected from `pnpm-lock.yaml`).
5. Node.js version (**Settings → General**): **22.x** or newer.
6. Add the environment variables from step 3, then **Deploy**.

Every push to `main` redeploys automatically.

## 5. Payload migrations

The database structure is defined by migration files in `src/migrations/`.

- **Production:** applied automatically on every deploy by `pnpm migrate` inside `vercel-build`.
- **Development:** Payload syncs the local database automatically (push mode).
- **After changing collections or fields in code:**
  ```bash
  pnpm migrate:create describe-the-change   # creates a new file in src/migrations
  git add src/migrations && git commit -m "Migration: describe-the-change"
  ```
  Then push, and the deploy applies it.
- To run migrations manually against production: `DATABASE_URL="<neon url>" pnpm migrate`.

## 6. Initial admin account

Open `https://your-site/admin`. On a fresh database Payload asks you to **create the first user**. Use the owner's email and a long password. That's it.

If you're ever locked out:
```bash
DATABASE_URL="<neon url>" PAYLOAD_SECRET="<same secret>" \
ADMIN_EMAIL=owner@example.com ADMIN_PASSWORD='a-long-new-password' pnpm create:admin
```

**Optional demo content:** run `DATABASE_URL="<neon url>" pnpm seed` to add clearly-labelled example pieces and projects for a walkthrough, and `pnpm seed:clear` to remove them before launch.

## 7. Connect a purchased custom domain

1. Buy the domain at any registrar (Cloudflare Registrar, Porkbun or Namecheap are inexpensive).
2. **Vercel → Project → Settings → Domains → Add** `yourdomain.com` **and** `www.yourdomain.com`. Choose `www` as primary and let the other redirect, or the reverse; either is fine, just be consistent.
3. Vercel shows the DNS records to add at your registrar, typically:
   - `A` record for `@` → `76.76.21.21`
   - `CNAME` for `www` → `cname.vercel-dns.com`
   (Use exactly what Vercel displays; it may differ.)
4. Wait until Vercel shows **Valid Configuration** (minutes to a few hours).
5. Update **`NEXT_PUBLIC_SITE_URL`** in Vercel to `https://www.yourdomain.com` and **redeploy**.
6. In the admin, set **Business info → Website address** to the same URL.

### GoDaddy (delightfulrestorationsmn.com)

The domain is registered at GoDaddy. In **GoDaddy → Domain → delightfulrestorationsmn.com → DNS → DNS Records**:

1. If GoDaddy's own website builder or **Forwarding** is turned on for this domain, turn it off first. It overrides the records below.
2. Edit the existing **A** record with Name `@` so it points to the IP Vercel shows (usually `76.76.21.21`). Delete any other `@` A records, such as GoDaddy's "Parked" one.
3. Edit the **CNAME** with Name `www` so it points to the value Vercel shows (usually `cname.vercel-dns.com`).
4. Leave the MX, TXT and NS records alone.
5. Back in Vercel, wait for both domains to show **Valid Configuration**.

Recommended primary address: **https://www.delightfulrestorationsmn.com**, with the bare domain redirecting to it. The committed QR code already points there.

## 8. HTTPS

Automatic. Vercel issues and renews free TLS certificates for every domain once DNS is valid. Nothing to configure.

## 9. Regenerate the QR code

Once the real domain works:

```bash
# set NEXT_PUBLIC_SITE_URL=https://www.yourdomain.com in .env (or pass --url)
pnpm generate:qr                       # → public/marketing/qr-website.svg + .png
pnpm generate:qr -- --path /trade --name trade        # QR straight to the trade page
pnpm generate:qr -- --url https://www.yourdomain.com --no-utm   # without tracking tags
```

- Use the **SVG** for anything printed (business cards, postcards, tags). It stays sharp at any size. Use the **PNG** (2048px) for Canva or Word.
- Codes include `?utm_source=qr&utm_medium=print` so analytics can count QR visits. Use `--no-utm` for a plain URL.
- Print at least **2 cm / 0.8 in** wide, dark on light, and test with two different phones before printing in bulk.
- Commit the files if you want them hosted at `yourdomain.com/marketing/qr-website.svg`.

**Regenerate whenever the domain changes.** Old printed codes will break if the old domain stops redirecting, so keep the old domain renewed and redirecting if you ever change it.

## 10. Search Console verification

See `LOCAL_SEO_SETUP.md` section 8. Short version: add the property, then either add the DNS TXT record (Domain property) or paste the HTML-tag code into **Admin → Settings → Google & sharing → Google Search Console verification code**, save and click Verify.

## 11. Sitemap submission

The sitemap is live at `https://yourdomain.com/sitemap.xml` and lists every page, project and piece (demo content is excluded). In Search Console, open **Sitemaps**, enter `sitemap.xml` and submit. robots.txt (`/robots.txt`) already points to it and blocks `/admin` and `/api`. Preview deployments are automatically blocked from indexing.

## 12. Backups and data ownership

You own all of it: the code (GitHub), the data (your Neon database) and the photos (your Blob store).

- **Neon Free** includes 6 hours of point-in-time restore and 1 manual snapshot. For real backups, take a monthly `pg_dump`:
  ```bash
  pg_dump "$DATABASE_URL" --no-owner --format=custom -f backup-$(date +%F).dump
  # restore:  pg_restore --no-owner -d "$NEW_DATABASE_URL" backup-YYYY-MM-DD.dump
  ```
  Keep the files somewhere safe (an external drive or cloud folder).
- **Photos:** download the Blob store occasionally (`npx vercel blob list` and `vercel blob get`, or the Vercel dashboard file browser). Note that browsing the dashboard counts toward Blob operations.
- **Code:** GitHub is the source of truth, so keep the repo private and keep at least one admin with access.

## 13. If free-tier limits are exceeded

This site is small, so it's unlikely, but here's what to do:

| Limit hit | Symptom | Fix |
|---|---|---|
| Neon compute or egress | Site errors or a 402 from the database | Upgrade Neon (usage-based) or move: `pg_dump` → any Postgres (Supabase, Railway, a VPS) → change `DATABASE_URL` |
| Neon storage (1 GB) | Writes fail | Very unlikely: photos aren't in the DB. Upgrade or prune old versions |
| Blob storage or transfer | Photos stop loading; Blob paused 30 days | Upgrade Vercel to Pro, or move photos to Cloudflare R2 (S3 adapter, see the cost note) and copy files across |
| Vercel image optimizations (5,000 a month on Hobby) | New image sizes stop being generated | Pro plan, or set `images.unoptimized: true` in `next.config.ts`: Payload already creates resized WebP versions, so pages stay fast |
| Vercel function usage | Pages slow or paused | Pro plan; pages are cached (ISR) so this needs real traffic |

Because everything is standard (Next.js, Postgres, S3-style storage), moving hosts later is a configuration change, not a rewrite.

---

## Privacy notes

- **Admin** pages and the API send `X-Robots-Tag: noindex` and are blocked in robots.txt.
- **Quote requests** can only be read by logged-in admins. The public API returns 403.
- **Customer photos** live in a separate private collection. Payload serves them only to logged-in admins. The underlying Blob files have random names under `private/` (Vercel Blob doesn't yet support truly private stores through Payload's adapter). They're never linked anywhere public.
- **Location data (GPS):** the photo versions the website shows are re-encoded without metadata, and customer photos are re-encoded in the browser before they're sent. With direct-to-Blob admin uploads, the browser's untouched original can stay in Blob storage under a random, unlinked name. That's why ADMIN_GUIDE.md recommends turning off camera location tags if the owner works from home.
- **Spam protection:** a hidden honeypot field, a minimum fill time, and a per-visitor limit of 5 submissions an hour (IP addresses are stored only as salted hashes).
