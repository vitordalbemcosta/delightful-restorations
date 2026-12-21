import type { MetadataRoute } from 'next'
import { getSeoSettings, getSiteSettings } from '@/lib/data'

export const revalidate = 3600

export default async function robots(): Promise<MetadataRoute.Robots> {
  const [s, seo] = await Promise.all([getSiteSettings(), getSeoSettings()])
  const isProduction = process.env.VERCEL_ENV ? process.env.VERCEL_ENV === 'production' : true
  if (seo.noIndex || !isProduction) {
    return { rules: [{ userAgent: '*', disallow: '/' }] }
  }
  return {
    rules: [{ userAgent: '*', allow: '/', disallow: ['/admin', '/api/'] }],
    sitemap: `${s.siteUrl}/sitemap.xml`,
    host: s.siteUrl,
  }
}
