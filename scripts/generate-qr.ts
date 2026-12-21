/**
 * Generates QR codes that point to the website.
 *
 *   pnpm generate:qr                         → uses NEXT_PUBLIC_SITE_URL from .env
 *   pnpm generate:qr -- --url https://example.com
 *   pnpm generate:qr -- --path /trade --name trade   (QR straight to a page)
 *
 * Output (public/marketing/):
 *   qr-<name>.svg   — vector, best for print (business cards, postcards, tags)
 *   qr-<name>.png   — 2048px raster for Canva, Word, social posts
 *
 * Each code carries a small "?utm_source=qr" tag so analytics can tell QR visits apart.
 */
import { mkdir, writeFile } from 'node:fs/promises'
import path from 'node:path'
import QRCode from 'qrcode'

try {
  process.loadEnvFile?.('.env')
} catch {
  /* no .env — fine */
}

function arg(name: string): string | undefined {
  const i = process.argv.indexOf(`--${name}`)
  return i > -1 ? process.argv[i + 1] : undefined
}

async function main() {
  const base = (arg('url') || process.env.NEXT_PUBLIC_SITE_URL || '').replace(/\/+$/, '')
  if (!/^https?:\/\//.test(base)) {
    console.error(
      'No site URL. Set NEXT_PUBLIC_SITE_URL in .env or pass --url https://yourdomain.com',
    )
    process.exit(1)
  }
  if (base.includes('localhost')) {
    console.warn(
      '⚠ The URL points to localhost — this QR code will not work on other phones. Use your real domain.',
    )
  }
  const pagePath = arg('path') || '/'
  const name =
    arg('name') ||
    (pagePath === '/' ? 'website' : pagePath.replace(/\W+/g, '-').replace(/^-|-$/g, ''))
  const noTracking = process.argv.includes('--no-utm')
  const url = new URL(pagePath, base + '/')
  if (!noTracking) {
    url.searchParams.set('utm_source', 'qr')
    url.searchParams.set('utm_medium', 'print')
  }
  const target = url.toString()

  const opts = {
    errorCorrectionLevel: 'M' as const,
    margin: 4,
    color: { dark: '#20211E', light: '#FFFFFF' },
  }
  const outDir = path.resolve('public/marketing')
  await mkdir(outDir, { recursive: true })
  const svg = await QRCode.toString(target, { ...opts, type: 'svg' })
  await writeFile(path.join(outDir, `qr-${name}.svg`), svg)
  await QRCode.toFile(path.join(outDir, `qr-${name}.png`), target, {
    ...opts,
    type: 'png',
    width: 2048,
  })
  console.log(`QR code for ${target}`)
  console.log(`  → public/marketing/qr-${name}.svg`)
  console.log(`  → public/marketing/qr-${name}.png`)
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
