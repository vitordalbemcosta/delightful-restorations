import type { Metadata } from 'next'
import { Button } from '@/components/Button'
import { Container } from '@/components/Container'
import { JsonLd } from '@/components/JsonLd'
import { ProjectCard } from '@/components/ProjectCard'
import { QuoteForm } from '@/components/QuoteForm'
import { SectionHeading } from '@/components/SectionHeading'
import { getPageText, getProjects, getSiteSettings } from '@/lib/data'
import { breadcrumbJsonLd } from '@/lib/jsonld'
import { buildMetadata } from '@/lib/seo'

export const revalidate = 3600

export async function generateMetadata(): Promise<Metadata> {
  const s = await getSiteSettings()
  return buildMetadata({
    title: 'Trade Furniture Restoration for Designers, Shops & Dealers',
    description: `Furniture restoration and refinishing for interior designers, vintage and antique shops, resellers and stylists in ${s.regionName}. Based in ${s.city}, ${s.state}.`,
    path: '/trade',
  })
}

export default async function TradePage() {
  const [t, projects, s] = await Promise.all([
    getPageText(),
    getProjects({ limit: 6 }),
    getSiteSettings(),
  ])
  const audiences = (t.tradeAudiences ?? []).map((a) => a.label).filter(Boolean)
  return (
    <>
      <Container size="wide" className="pt-12 sm:pt-20">
        <SectionHeading as="h1" eyebrow="Trade" title={t.tradeHeading} intro={t.tradeIntro} />
        {audiences.length > 0 && (
          <ul className="mt-12 flex flex-wrap gap-2" aria-label="Who I work with">
            {audiences.map((a) => (
              <li key={a} className="border border-charcoal/20 px-4 py-2 text-[0.92rem]">
                {a}
              </li>
            ))}
          </ul>
        )}
        <div className="mt-10">
          <Button href="#inquiry">Trade Inquiries</Button>
        </div>
      </Container>

      {projects.length > 0 && (
        <Container size="wide" className="mt-20">
          <h2 className="eyebrow mb-8 text-charcoal">Recent transformations</h2>
          <div className="grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
            {projects.slice(0, 3).map((p) => (
              <ProjectCard key={p.id} project={p} />
            ))}
          </div>
        </Container>
      )}

      <Container
        size="default"
        className="mt-24 grid gap-12 border-t border-rule pt-14 lg:grid-cols-[2fr_3fr] lg:gap-16"
      >
        <div>
          <h2 className="text-4xl sm:text-5xl">Let’s talk.</h2>
          <p className="mt-5 text-lg leading-relaxed text-muted">{t.tradeBody}</p>
        </div>
        <div id="inquiry" className="scroll-mt-28">
          <QuoteForm variant="trade" />
        </div>
      </Container>
      <JsonLd
        data={breadcrumbJsonLd(s.siteUrl, [
          { name: 'Home', path: '/' },
          { name: 'Trade', path: '/trade' },
        ])}
      />
    </>
  )
}
