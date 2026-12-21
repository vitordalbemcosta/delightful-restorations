import type { Metadata } from 'next'
import { Container } from '@/components/Container'
import { JsonLd } from '@/components/JsonLd'
import { QuoteForm } from '@/components/QuoteForm'
import { SectionHeading } from '@/components/SectionHeading'
import { getPageText, getServices, getSiteSettings } from '@/lib/data'
import { breadcrumbJsonLd } from '@/lib/jsonld'
import { telHref } from '@/lib/format'
import { buildMetadata } from '@/lib/seo'

export const revalidate = 3600

export async function generateMetadata(): Promise<Metadata> {
  const s = await getSiteSettings()
  return buildMetadata({
    title: 'Request a Furniture Restoration Quote',
    description: `Send photos of your dresser, table or chair for a no-obligation furniture refinishing or restoration estimate in ${s.city}, ${s.state} and ${s.regionName}.`,
    path: '/request-a-quote',
  })
}

export default async function QuotePage() {
  const [t, services, s] = await Promise.all([getPageText(), getServices(), getSiteSettings()])
  return (
    <Container
      size="default"
      className="grid gap-12 pt-8 sm:pt-14 lg:grid-cols-[2fr_3fr] lg:gap-16"
    >
      <div>
        <SectionHeading
          as="h1"
          eyebrow="Restoration inquiry"
          title={t.quoteHeading}
          intro={t.quoteIntro}
        />
        <ul className="mt-10 space-y-4 border-t border-rule pt-8 text-[0.95rem] text-muted">
          <li>
            <strong className="font-medium text-charcoal">Photos help most.</strong> Front, sides
            and any damage up close.
          </li>
          <li>
            <strong className="font-medium text-charcoal">Rough size is fine.</strong> Width, depth
            and height, if handy.
          </li>
          {s.responseTime && (
            <li>
              <strong className="font-medium text-charcoal">Reply time:</strong> usually{' '}
              {s.responseTime}.
            </li>
          )}
          {s.phone && (
            <li>
              <strong className="font-medium text-charcoal">Prefer to talk?</strong> Call{' '}
              {s.ownerName ? `${s.ownerName.split(' ')[0]} ` : ''}at{' '}
              <a href={telHref(s.phone)} className="text-charcoal underline underline-offset-4">
                {s.phone}
              </a>
              .
            </li>
          )}
          <li>
            Based in {s.city}, {s.state} · Serving {s.regionName}
          </li>
        </ul>
      </div>
      <div>
        <QuoteForm variant="quote" services={services.map((x) => x.name)} />
      </div>
      <JsonLd
        data={breadcrumbJsonLd(s.siteUrl, [
          { name: 'Home', path: '/' },
          { name: 'Request a Quote', path: '/request-a-quote' },
        ])}
      />
    </Container>
  )
}
