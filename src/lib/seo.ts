import 'server-only'
import type { Metadata } from 'next'
import type { Media } from '../payload-types'
import { asMedia, getSeoSettings, getSiteSettings } from './data'

export function absoluteUrl(base: string, path = '/'): string {
  if (/^https?:\/\//.test(path)) return path
  return `${base.replace(/\/+$/, '')}${path.startsWith('/') ? path : `/${path}`}`
}

/** Best size of a media doc for link previews (1200×630 crop when available). */
export function ogImageUrl(base: string, media: Media | null | undefined): string | undefined {
  if (!media) return undefined
  const url = media.sizes?.og?.url || media.sizes?.large?.url || media.url
  return url ? absoluteUrl(base, url) : undefined
}

type BuildArgs = {
  /** Page title without the brand; the template appends " | Brand". */
  title?: string
  /** When true, `title` is used as-is (homepage). */
  absoluteTitle?: boolean
  description?: string | null
  path: string
  image?: unknown
  noIndex?: boolean
  type?: 'website' | 'article'
}

export async function buildMetadata(args: BuildArgs): Promise<Metadata> {
  const [settings, seo] = await Promise.all([getSiteSettings(), getSeoSettings()])
  const base = settings.siteUrl
  const brand = settings.businessName
  const fullTitle =
    args.absoluteTitle || !args.title ? args.title || brand : `${args.title} | ${brand}`
  const description = (args.description || seo.homeDescription || settings.tagline || '')
    .trim()
    .slice(0, 200)
  const image =
    ogImageUrl(base, asMedia(args.image)) || ogImageUrl(base, asMedia(seo.defaultSocialImage))
  const url = absoluteUrl(base, args.path)
  const noIndex = Boolean(args.noIndex || seo.noIndex)

  return {
    title: { absolute: fullTitle },
    description,
    alternates: { canonical: url },
    robots: noIndex ? { index: false, follow: false } : { index: true, follow: true },
    openGraph: {
      title: fullTitle,
      description,
      url,
      siteName: brand,
      locale: 'en_US',
      type: args.type ?? 'website',
      ...(image ? { images: [{ url: image, width: 1200, height: 630 }] } : {}),
    },
    twitter: {
      card: image ? 'summary_large_image' : 'summary',
      title: fullTitle,
      description,
      ...(image ? { images: [image] } : {}),
    },
  }
}
