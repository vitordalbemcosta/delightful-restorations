import type { Metadata } from 'next'
import { Button } from '@/components/Button'
import { Container } from '@/components/Container'
import { JsonLd } from '@/components/JsonLd'
import { ProjectCard } from '@/components/ProjectCard'
import { SectionHeading } from '@/components/SectionHeading'
import { EVENTS } from '@/lib/analytics'
import { getProjects, getSiteSettings } from '@/lib/data'
import { breadcrumbJsonLd } from '@/lib/jsonld'
import { buildMetadata } from '@/lib/seo'

export const revalidate = 3600

export async function generateMetadata(): Promise<Metadata> {
  const s = await getSiteSettings()
  return buildMetadata({
    title: 'Before & After Furniture Restoration Portfolio',
    description: `Before and after photos of furniture refinished and restored in ${s.city}, ${s.state} — dressers, tables, chairs and more from around ${s.regionName}.`,
    path: '/portfolio',
  })
}

export default async function PortfolioPage() {
  const [projects, s] = await Promise.all([getProjects(), getSiteSettings()])
  const [lead, ...rest] = projects
  return (
    <Container size="wide" className="pt-12 sm:pt-20">
      <SectionHeading
        as="h1"
        eyebrow="Portfolio"
        title="Before & after."
        intro="A record of pieces brought back — what they looked like when they arrived, and how they left."
        className="mb-14"
      />
      {projects.length === 0 && (
        <p className="text-lg text-muted">Projects are being photographed. Check back soon.</p>
      )}
      {lead && (
        <div className="mb-20">
          <ProjectCard project={lead} priority headingLevel="h2" />
        </div>
      )}
      {rest.length > 0 && (
        <div className="grid gap-x-8 gap-y-16 sm:grid-cols-2 lg:grid-cols-3">
          {rest.map((p) => (
            <ProjectCard key={p.id} project={p} headingLevel="h2" />
          ))}
        </div>
      )}
      <div className="mt-24 border-t border-rule pt-12 text-center">
        <h2 className="text-4xl">Have something similar?</h2>
        <p className="mt-3 text-muted">Send a few photos and I’ll tell you what’s possible.</p>
        <div className="mt-6">
          <Button href="/request-a-quote" track={EVENTS.quoteClick}>
            Request a Quote
          </Button>
        </div>
      </div>
      <JsonLd
        data={breadcrumbJsonLd(s.siteUrl, [
          { name: 'Home', path: '/' },
          { name: 'Portfolio', path: '/portfolio' },
        ])}
      />
    </Container>
  )
}
