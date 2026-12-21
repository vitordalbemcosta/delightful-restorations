import type { Metadata } from 'next'
import { Container } from '@/components/Container'
import { JsonLd } from '@/components/JsonLd'
import { QuoteForm } from '@/components/QuoteForm'
import { SectionHeading } from '@/components/SectionHeading'
import { TrackedLink } from '@/components/TrackedLink'
import { EVENTS } from '@/lib/analytics'
import { getPageText, getPiece, getSiteSettings } from '@/lib/data'
import { smsHref, telHref } from '@/lib/format'
import { breadcrumbJsonLd } from '@/lib/jsonld'
import { buildMetadata } from '@/lib/seo'

export async function generateMetadata(): Promise<Metadata> {
  const s = await getSiteSettings()
  return buildMetadata({
    title: 'Contact',
    description: `Get in touch with ${s.businessName}, a furniture restoration studio in ${s.city}, ${s.state}.`,
    path: '/contact',
  })
}

type Props = { searchParams: Promise<{ piece?: string }> }

export default async function ContactPage({ searchParams }: Props) {
  const { piece: pieceSlug } = await searchParams
  const [t, s, piece] = await Promise.all([
    getPageText(),
    getSiteSettings(),
    pieceSlug && /^[a-z0-9-]{1,120}$/.test(pieceSlug) ? getPiece(pieceSlug) : Promise.resolve(null),
  ])
  const hours = (s.hours ?? []).filter((h) => h.day && h.opens && h.closes)
  return (
    <Container
      size="default"
      className="grid gap-12 pt-12 sm:pt-20 lg:grid-cols-[2fr_3fr] lg:gap-16"
    >
      <div>
        <SectionHeading as="h1" eyebrow="Contact" title={t.contactHeading} intro={t.contactIntro} />
        <dl className="mt-10 space-y-6 border-t border-rule pt-8 text-[0.98rem]">
          {s.email && (
            <div>
              <dt className="eyebrow mb-1">Email</dt>
              <dd>
                <TrackedLink
                  href={`mailto:${s.email}`}
                  event={EVENTS.emailClick}
                  className="break-all underline underline-offset-4"
                >
                  {s.email}
                </TrackedLink>
              </dd>
            </div>
          )}
          {s.phone && (
            <div>
              <dt className="eyebrow mb-1">Phone</dt>
              <dd className="flex flex-wrap gap-x-4">
                <TrackedLink
                  href={telHref(s.phone)}
                  event={EVENTS.phoneClick}
                  className="underline underline-offset-4"
                >
                  {s.phone}
                </TrackedLink>
                {s.textingWelcome && (
                  <TrackedLink
                    href={smsHref(s.phone)}
                    event={EVENTS.phoneClick}
                    className="underline underline-offset-4"
                  >
                    Send a text
                  </TrackedLink>
                )}
              </dd>
            </div>
          )}
          <div>
            <dt className="eyebrow mb-1">Location</dt>
            <dd>
              {s.showAddress && s.address?.street ? (
                <address className="not-italic">
                  {s.address.street}
                  <br />
                  {s.city}, {s.state} {s.address.postalCode}
                </address>
              ) : (
                <>
                  Based in {s.city}, {s.state}. Serving {s.regionName}.
                </>
              )}
            </dd>
          </div>
          <div>
            <dt className="eyebrow mb-1">Hours</dt>
            <dd>
              {hours.length ? (
                <ul>
                  {hours.map((h, i) => (
                    <li key={i}>
                      {h.day}: {h.opens}–{h.closes}
                    </li>
                  ))}
                </ul>
              ) : (
                s.hoursNote || 'By appointment'
              )}
            </dd>
          </div>
          {s.pickupDeliveryInfo && (
            <div>
              <dt className="eyebrow mb-1">Pickup & delivery</dt>
              <dd className="whitespace-pre-line">{s.pickupDeliveryInfo}</dd>
            </div>
          )}
        </dl>
      </div>
      <div>
        <QuoteForm
          variant="contact"
          pieceSlug={piece?.slug ?? undefined}
          pieceTitle={piece?.title}
          defaultMessage={
            piece ? `Hi! I’m interested in the ${piece.title}. Is it still available?` : undefined
          }
        />
      </div>
      <JsonLd
        data={breadcrumbJsonLd(s.siteUrl, [
          { name: 'Home', path: '/' },
          { name: 'Contact', path: '/contact' },
        ])}
      />
    </Container>
  )
}
