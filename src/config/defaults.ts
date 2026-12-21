/**
 * Fallback values used only when the matching CMS setting is empty.
 *
 * The real values live in Payload → Site Settings / SEO Settings, so the owner
 * can change the business name, contact details and SEO text without code.
 * BRAND_NAME is the current working name (not final). Change it in Site Settings.
 */
export const BRAND_NAME = 'Delightful Restorations'

export const DEFAULTS = {
  brandName: BRAND_NAME,
  tagline: 'Furniture restoration & restored vintage pieces',
  primaryCity: 'Saint Paul',
  state: 'Minnesota',
  stateAbbr: 'MN',
  region: 'the Twin Cities',
  country: 'US',
  ownerName: 'Kathy Elli',
  phone: '(612) 812-8133',
} as const

/** Canonical site URL. CMS value wins, then env, then localhost for development. */
export function envSiteUrl(): string {
  const url =
    process.env.NEXT_PUBLIC_SITE_URL ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : '') ||
    'http://localhost:3000'
  return url.replace(/\/+$/, '')
}
