import type { Metadata } from 'next'
import Link from 'next/link'
import { Button } from '@/components/Button'
import { Container } from '@/components/Container'
import { JsonLd } from '@/components/JsonLd'
import { MediaImage } from '@/components/MediaImage'
import { ProjectCard } from '@/components/ProjectCard'
import { SectionHeading } from '@/components/SectionHeading'
import { EVENTS } from '@/lib/analytics'
import {
  asMedia,
  getHomepage,
  getPageText,
  getProjects,
  getServices,
  getSiteSettings,
} from '@/lib/data'
import { lines } from '@/lib/format'
import { breadcrumbJsonLd } from '@/lib/jsonld'
import { buildMetadata } from '@/lib/seo'

export const revalidate = 3600

export async function generateMetadata(): Promise<Metadata> {
  const s = await getSiteSettings()
  return buildMetadata({
    title: `Furniture Refinishing & Restoration in ${s.city}, ${s.state}`,
    description: `Furniture refinishing, restoration and repair in ${s.city === 'Saint Paul' ? 'St. Paul' : s.city}, ${s.state}, for homes across ${s.regionName}. Send photos for a no-obligation estimate.`,
    path: '/restoration',
  })
}

export default async function RestorationPage() {
  const [t, services, projects, s, home] = await Promise.all([
    getPageText(),
    getServices(),
    getProjects({ limit: 3 }),
    getSiteSettings(),
    getHomepage(),
  ])
  const areas = (s.serviceAreas ?? []).map((a) => a.name).filter(Boolean)
  return (
    <>
      <Container
        size="wide"
        className="grid gap-10 pt-8 sm:pt-14 lg:grid-cols-[1fr_1fr] lg:items-center lg:gap-16"
      >
        <SectionHeading
          as="h1"
          eyebrow="Restoration & refinishing"
          title={t.restorationHeading}
          intro={t.restorationIntro}
        />
        <div className="relative aspect-[4/3] overflow-hidden bg-linen/40 lg:aspect-auto lg:h-[min(70svh,600px)]">
          <MediaImage
            media={asMedia(t.restorationImage)}
            fill
            size="large"
            priority
            sizes="(min-width: 1024px) 50vw, 100vw"
            placeholderLabel="Photo of restoration work"
          />
        </div>
      </Container>

      <Container size="wide" className="mt-24">
        <h2 className="mb-10 text-4xl sm:text-5xl">What I can help with</h2>
        {services.length > 0 ? (
          <ul className="grid gap-px border-y border-rule bg-rule sm:grid-cols-2">
            {services.map((svc) => (
              <li key={svc.id} className="bg-ivory py-8 sm:p-10">
                <h3 className="text-[1.8rem] leading-tight">{svc.name}</h3>
                <p className="mt-3 max-w-lg leading-relaxed text-muted">{svc.summary}</p>
                {lines(svc.details).length > 0 && (
                  <ul className="mt-4 space-y-1.5 text-[0.95rem]">
                    {lines(svc.details).map((d) => (
                      <li key={d} className="flex gap-3">
                        <span aria-hidden="true" className="text-walnut">
                          —
                        </span>
                        {d}
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            ))}
          </ul>
        ) : (
          <p className="max-w-xl text-lg text-muted">
            Every project is a little different. Send photos of your piece and describe what you’d
            like — I’ll tell you honestly what’s possible.
          </p>
        )}
      </Container>

      <Container
        size="wide"
        className="mt-24 grid gap-12 border-t border-rule pt-14 lg:grid-cols-[1fr_2fr]"
      >
        <h2 className="text-4xl sm:text-5xl">How it works</h2>
        <ol className="grid gap-10 sm:grid-cols-2">
          {home.process.map((step, i) => (
            <li key={i} className="border-t border-charcoal/80 pt-5">
              <p className="font-serif text-xl text-walnut">{String(i + 1).padStart(2, '0')}</p>
              <h3 className="mt-2 text-[1.6rem] leading-tight">{step.title}</h3>
              {step.text && <p className="mt-2 leading-relaxed text-muted">{step.text}</p>}
            </li>
          ))}
        </ol>
      </Container>

      <Container size="narrow" className="mt-24">
        <p className="font-serif text-[1.7rem] leading-snug sm:text-3xl">{t.restorationNote}</p>
        <p className="mt-6 text-muted">
          Based in {s.city}, {s.state}, working with clients across {s.regionName}
          {areas.length ? `, including ${areas.join(', ')}` : ''}.
        </p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Button href="/request-a-quote" track={EVENTS.quoteClick}>
            Request a Quote
          </Button>
          <Button href="/portfolio" variant="secondary">
            See the portfolio
          </Button>
        </div>
      </Container>

      {projects.length > 0 && (
        <Container size="wide" className="mt-24">
          <div className="mb-10 flex items-end justify-between">
            <h2 className="text-4xl">Recent work</h2>
            <Link
              href="/portfolio"
              className="underline decoration-charcoal/30 underline-offset-[6px]"
            >
              All projects
            </Link>
          </div>
          <div className="grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
            {projects.map((p) => (
              <ProjectCard key={p.id} project={p} />
            ))}
          </div>
        </Container>
      )}
      <JsonLd
        data={breadcrumbJsonLd(s.siteUrl, [
          { name: 'Home', path: '/' },
          { name: 'Restoration', path: '/restoration' },
        ])}
      />
    </>
  )
}
