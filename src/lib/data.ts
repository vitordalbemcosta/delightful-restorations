import 'server-only'
import { cache } from 'react'
import { DEFAULTS, envSiteUrl } from '../config/defaults'
import { HOMEPAGE_DEFAULTS } from '../globals/Homepage'
import { PAGE_TEXT_DEFAULTS } from '../globals/PageText'
import type {
  Homepage,
  PageText,
  Piece,
  Project,
  SeoSetting,
  Service,
  SiteSetting,
  Testimonial,
} from '../payload-types'
import { getPayloadClient } from './payload'

/**
 * All website data access goes through here. Every function is defensive: if the
 * database is unreachable or a value is empty we fall back to safe defaults so a
 * page never crashes because a setting is missing.
 */

async function safe<T>(fn: () => Promise<T>, fallback: T): Promise<T> {
  try {
    return await fn()
  } catch (err) {
    if (process.env.NODE_ENV !== 'test') console.error('[data]', (err as Error).message)
    return fallback
  }
}

/** Use `value` unless it is empty, otherwise `fallback`. */
function pick<T>(value: T | null | undefined, fallback: T): T {
  if (value === null || value === undefined) return fallback
  if (typeof value === 'string' && value.trim() === '') return fallback
  if (Array.isArray(value) && value.length === 0) return fallback
  return value
}

export type Settings = SiteSetting & {
  businessName: string
  city: string
  state: string
  regionName: string
  siteUrl: string
}

export const getSiteSettings = cache(async (): Promise<Settings> => {
  const s = await safe(
    async () => (await getPayloadClient()).findGlobal({ slug: 'site-settings', depth: 1 }),
    {} as SiteSetting,
  )
  return {
    ...s,
    businessName: pick(s.businessName, DEFAULTS.brandName),
    tagline: pick(s.tagline, DEFAULTS.tagline),
    city: pick(s.city, DEFAULTS.primaryCity),
    state: pick(s.state, DEFAULTS.stateAbbr),
    regionName: pick(s.regionName, DEFAULTS.region),
    siteUrl: pick(s.siteUrl, envSiteUrl()).replace(/\/+$/, ''),
  }
})

export const getSeoSettings = cache(async (): Promise<SeoSetting> =>
  safe(
    async () => (await getPayloadClient()).findGlobal({ slug: 'seo-settings', depth: 1 }),
    {} as SeoSetting,
  ),
)

export type HomepageData = Homepage & typeof HOMEPAGE_DEFAULTS

export const getHomepage = cache(async (): Promise<HomepageData> => {
  const h = await safe(
    async () => (await getPayloadClient()).findGlobal({ slug: 'homepage', depth: 2 }),
    {} as Homepage,
  )
  const merged = { ...h } as Record<string, unknown>
  for (const [k, v] of Object.entries(HOMEPAGE_DEFAULTS))
    merged[k] = pick(h[k as keyof Homepage] as never, v as never)
  return merged as unknown as HomepageData
})

export type PageTextData = PageText & typeof PAGE_TEXT_DEFAULTS

export const getPageText = cache(async (): Promise<PageTextData> => {
  const p = await safe(
    async () => (await getPayloadClient()).findGlobal({ slug: 'page-text', depth: 1 }),
    {} as PageText,
  )
  const merged = { ...p } as Record<string, unknown>
  for (const [k, v] of Object.entries(PAGE_TEXT_DEFAULTS))
    merged[k] = pick(p[k as keyof PageText] as never, v as never)
  return merged as unknown as PageTextData
})

const STATUS_ORDER: Record<string, number> = { available: 0, reserved: 1, sold: 2 }

export const getPieces = cache(async (opts: { featuredOnly?: boolean; limit?: number } = {}) => {
  const docs = await safe(async () => {
    const payload = await getPayloadClient()
    const res = await payload.find({
      collection: 'pieces',
      depth: 1,
      limit: opts.limit ?? 200,
      sort: '-updatedAt',
      where: {
        _status: { equals: 'published' },
        ...(opts.featuredOnly ? { featured: { equals: true } } : {}),
      },
    })
    return res.docs
  }, [] as Piece[])
  return [...docs].sort((a, b) => (STATUS_ORDER[a.status] ?? 9) - (STATUS_ORDER[b.status] ?? 9))
})

export const getPiece = cache(async (slug: string) =>
  safe(
    async () => {
      const payload = await getPayloadClient()
      const res = await payload.find({
        collection: 'pieces',
        depth: 2,
        limit: 1,
        where: { slug: { equals: slug }, _status: { equals: 'published' } },
      })
      return res.docs[0] ?? null
    },
    null as Piece | null,
  ),
)

export const getProjects = cache(async (opts: { featuredOnly?: boolean; limit?: number } = {}) =>
  safe(async () => {
    const payload = await getPayloadClient()
    const res = await payload.find({
      collection: 'projects',
      depth: 1,
      limit: opts.limit ?? 200,
      sort: '-completionDate',
      where: {
        _status: { equals: 'published' },
        ...(opts.featuredOnly ? { featured: { equals: true } } : {}),
      },
    })
    return res.docs
  }, [] as Project[]),
)

export const getProject = cache(async (slug: string) =>
  safe(
    async () => {
      const payload = await getPayloadClient()
      const res = await payload.find({
        collection: 'projects',
        depth: 2,
        limit: 1,
        where: { slug: { equals: slug }, _status: { equals: 'published' } },
      })
      return res.docs[0] ?? null
    },
    null as Project | null,
  ),
)

export const getServices = cache(async () =>
  safe(async () => {
    const payload = await getPayloadClient()
    const res = await payload.find({
      collection: 'services',
      depth: 1,
      limit: 50,
      sort: 'order',
      where: { showOnWebsite: { equals: true } },
    })
    return res.docs
  }, [] as Service[]),
)

export const getTestimonials = cache(async () =>
  safe(async () => {
    const payload = await getPayloadClient()
    const res = await payload.find({
      collection: 'testimonials',
      depth: 0,
      limit: 12,
      where: { published: { equals: true }, permissionConfirmed: { equals: true } },
    })
    return res.docs
  }, [] as Testimonial[]),
)

export { asMedia, asMediaList } from './media'
