import type { Piece, Service } from '../payload-types'
import type { Settings } from './data'
import { asMedia, asMediaList } from './media'

/**
 * Schema.org JSON-LD builders. Rule: only output a property when real data
 * exists. No invented ratings, reviews, prices, addresses, hours or coordinates.
 */

type Json = Record<string, unknown>

const clean = <T extends Json>(obj: T): T =>
  Object.fromEntries(
    Object.entries(obj).filter(([, v]) => {
      if (v === undefined || v === null || v === '') return false
      if (Array.isArray(v) && v.length === 0) return false
      return true
    }),
  ) as T

const abs = (base: string, path?: string | null) =>
  path
    ? /^https?:\/\//.test(path)
      ? path
      : `${base}${path.startsWith('/') ? '' : '/'}${path}`
    : undefined

export const businessId = (base: string) => `${base}/#business`
export const websiteId = (base: string) => `${base}/#website`

const STATE_NAMES: Record<string, string> = { MN: 'Minnesota', WI: 'Wisconsin' }

export function localBusinessJsonLd(s: Settings, services: Service[], description?: string): Json {
  const base = s.siteUrl
  const logo = asMedia(s.logo)
  const sameAs = [
    s.instagramUrl,
    s.facebookUrl,
    s.googleBusinessUrl,
    s.marketplaceProfileUrl,
  ].filter((u): u is string => Boolean(u))

  const address = clean({
    '@type': 'PostalAddress',
    streetAddress: s.showAddress ? s.address?.street : undefined,
    postalCode: s.showAddress ? s.address?.postalCode : undefined,
    addressLocality: s.city,
    addressRegion: s.state,
    addressCountry: 'US',
  })

  const areaServed = (s.serviceAreas ?? [])
    .map((a) => a?.name?.trim())
    .filter((n): n is string => Boolean(n))
    .map((name) => ({ '@type': 'Place', name }))

  const hours = (s.hours ?? [])
    .filter((h) => h?.day && h.opens && h.closes)
    .map((h) => ({
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: `https://schema.org/${h.day}`,
      opens: h.opens,
      closes: h.closes,
    }))

  const catalog =
    services.length > 0
      ? {
          '@type': 'OfferCatalog',
          name: 'Furniture restoration services',
          itemListElement: services.map((svc) =>
            clean({
              '@type': 'Offer',
              itemOffered: clean({ '@type': 'Service', name: svc.name, description: svc.summary }),
            }),
          ),
        }
      : undefined

  return clean({
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    '@id': businessId(base),
    name: s.businessName,
    description,
    url: base,
    email: s.email || undefined,
    telephone: s.phone || undefined,
    logo: logo?.url ? abs(base, logo.url) : undefined,
    image: logo?.url ? abs(base, logo.url) : undefined,
    address,
    areaServed: areaServed.length
      ? areaServed
      : [
          { '@type': 'City', name: `${s.city}, ${STATE_NAMES[s.state] ?? s.state}` },
          { '@type': 'Place', name: 'Twin Cities metropolitan area' },
        ],
    openingHoursSpecification: hours,
    sameAs,
    hasOfferCatalog: catalog,
  })
}

export function websiteJsonLd(s: Settings): Json {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': websiteId(s.siteUrl),
    name: s.businessName,
    url: s.siteUrl,
    inLanguage: 'en-US',
    publisher: { '@id': businessId(s.siteUrl) },
  }
}

export function breadcrumbJsonLd(base: string, items: { name: string; path: string }[]): Json {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((it, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: it.name,
      item: abs(base, it.path),
    })),
  }
}

const AVAILABILITY: Record<string, string> = {
  available: 'https://schema.org/InStock',
  reserved: 'https://schema.org/LimitedAvailability',
  sold: 'https://schema.org/SoldOut',
}

/**
 * Product markup is only valid for Google when it has offers (or reviews), so we
 * only emit it when a real, visible price exists.
 */
export function productJsonLd(s: Settings, piece: Piece, description?: string): Json | null {
  if (piece.isDemo || piece.hidePrice || typeof piece.price !== 'number') return null
  const base = s.siteUrl
  const images = [asMedia(piece.featuredImage), ...asMediaList(piece.gallery)]
    .map((m) => abs(base, m?.sizes?.large?.url || m?.url))
    .filter(Boolean)
  const url = `${base}/available-pieces/${piece.slug}`
  return clean({
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: piece.title,
    description: description || piece.shortDescription || undefined,
    image: images,
    url,
    material: piece.materials || undefined,
    itemCondition: 'https://schema.org/RefurbishedCondition',
    offers: clean({
      '@type': 'Offer',
      url,
      price: piece.price.toFixed(2),
      priceCurrency: 'USD',
      availability: AVAILABILITY[piece.status] ?? AVAILABILITY.available,
      seller: { '@id': businessId(base) },
    }),
  })
}

/** Serialize JSON-LD safely for embedding in a <script> tag. */
export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
}
