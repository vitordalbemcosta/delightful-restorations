import type { MetadataRoute } from 'next'
import { getPieces, getProjects, getSiteSettings } from '@/lib/data'

export const revalidate = 3600

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [s, pieces, projects] = await Promise.all([getSiteSettings(), getPieces(), getProjects()])
  const base = s.siteUrl
  const staticPages = [
    '',
    '/available-pieces',
    '/portfolio',
    '/restoration',
    '/trade',
    '/about',
    '/request-a-quote',
    '/contact',
  ]
  return [
    ...staticPages.map((p) => ({
      url: `${base}${p}`,
      changeFrequency: 'weekly' as const,
      priority: p === '' ? 1 : 0.8,
    })),
    ...projects
      .filter((p) => p.slug && !p.isDemo)
      .map((p) => ({
        url: `${base}/portfolio/${p.slug}`,
        lastModified: p.updatedAt,
        priority: 0.7,
      })),
    ...pieces
      .filter((p) => p.slug && !p.isDemo)
      .map((p) => ({
        url: `${base}/available-pieces/${p.slug}`,
        lastModified: p.updatedAt,
        priority: p.status === 'sold' ? 0.4 : 0.7,
      })),
  ]
}
