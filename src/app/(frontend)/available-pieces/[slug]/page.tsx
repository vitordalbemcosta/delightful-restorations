import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { BeforeAfter } from '@/components/BeforeAfter'
import { Breadcrumbs } from '@/components/Breadcrumbs'
import { Button } from '@/components/Button'
import { Container } from '@/components/Container'
import { Gallery } from '@/components/Gallery'
import { JsonLd } from '@/components/JsonLd'
import { PieceCard } from '@/components/PieceCard'
import { RichText } from '@/components/RichText'
import { StatusBadge } from '@/components/StatusBadge'
import { TrackedLink } from '@/components/TrackedLink'
import { furnitureTypeLabel } from '@/config/furniture'
import { EVENTS } from '@/lib/analytics'
import { asMedia, asMediaList, getPiece, getPieces, getSiteSettings } from '@/lib/data'
import { formatDate, formatDimensions, formatPrice, telHref } from '@/lib/format'
import { breadcrumbJsonLd, productJsonLd } from '@/lib/jsonld'
import { buildMetadata } from '@/lib/seo'

export const revalidate = 3600
export const dynamicParams = true

type Params = { params: Promise<{ slug: string }> }

export async function generateStaticParams() {
  const pieces = await getPieces()
  return pieces.filter((p) => p.slug).map((p) => ({ slug: p.slug as string }))
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params
  const [piece, s] = await Promise.all([getPiece(slug), getSiteSettings()])
  if (!piece) return { title: 'Not found', robots: { index: false } }
  const sold = piece.status === 'sold'
  return buildMetadata({
    title: piece.seo?.metaTitle || `${piece.title}${sold ? ' (Sold)' : ''}`,
    description:
      piece.seo?.metaDescription ||
      piece.shortDescription ||
      `${piece.title}, restored by hand in ${s.city}, ${s.state}.`,
    path: `/available-pieces/${piece.slug}`,
    noIndex: Boolean(piece.isDemo),
    image: piece.seo?.socialImage || piece.featuredImage,
  })
}

export default async function PiecePage({ params }: Params) {
  const { slug } = await params
  const [piece, s, all] = await Promise.all([getPiece(slug), getSiteSettings(), getPieces()])
  if (!piece) notFound()

  const sold = piece.status === 'sold'
  const reserved = piece.status === 'reserved'
  const price = formatPrice(piece.price, piece.hidePrice)
  const dims = formatDimensions(piece.dimensions)
  const images = [asMedia(piece.featuredImage), ...asMediaList(piece.gallery)].filter(
    (m): m is NonNullable<typeof m> => Boolean(m),
  )
  const before = asMedia(piece.beforeImage)
  const pickup = piece.pickupDeliveryInformation || s.pickupDeliveryInfo
  const more = all.filter((p) => p.id !== piece.id && p.status !== 'sold').slice(0, 3)
  const completed = formatDate(piece.dateCompleted)

  const details: [string, string | null | undefined][] = [
    ['Size', dims],
    ['Materials', piece.materials],
    ['Type', furnitureTypeLabel(piece.furnitureType)],
    ['Finished', completed],
  ]

  return (
    <>
      <Container size="wide" className="pt-8 sm:pt-12">
        <Breadcrumbs
          items={[
            { name: 'Home', path: '/' },
            { name: 'Available Pieces', path: '/available-pieces' },
            { name: piece.title },
          ]}
        />
        <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-16">
          <Gallery images={images} title={piece.title} priority />
          <div className="lg:sticky lg:top-28 lg:self-start">
            <StatusBadge status={piece.status} />
            <h1 className="mt-4 text-[2.5rem] leading-[1.05] sm:text-[3.4rem]">{piece.title}</h1>
            <p className="mt-4 text-2xl tabular-nums">
              {sold ? (
                <span className="text-muted">Sold</span>
              ) : (
                (price ?? <span className="text-lg text-muted">Price on request</span>)
              )}
            </p>
            {piece.shortDescription && (
              <p className="mt-5 text-lg leading-relaxed text-muted">{piece.shortDescription}</p>
            )}

            <div className="mt-8 flex flex-col gap-3">
              {sold ? (
                <>
                  <p className="font-serif text-2xl">Interested in something similar?</p>
                  <p className="text-muted">
                    This one has found its home, but I can keep an eye out — or restore a piece you
                    already own.
                  </p>
                  <Button
                    href={`/request-a-quote?ref=${encodeURIComponent(piece.slug ?? '')}`}
                    track={EVENTS.quoteClick}
                  >
                    Ask about something similar
                  </Button>
                  <Button href="/available-pieces" variant="secondary">
                    See what’s available
                  </Button>
                </>
              ) : (
                <>
                  <Button
                    href={`/contact?piece=${encodeURIComponent(piece.slug ?? '')}`}
                    track="piece_interest_click"
                  >
                    {reserved ? 'Join the waitlist for this piece' : 'I’m interested'}
                  </Button>
                  {piece.marketplaceUrl && (
                    <TrackedLink
                      href={piece.marketplaceUrl}
                      event={EVENTS.marketplaceClick}
                      className="inline-flex min-h-11 items-center justify-center border border-charcoal/80 px-6 py-3.5 text-[0.95rem] font-medium hover:bg-charcoal hover:text-paper"
                    >
                      View Marketplace Listing <span aria-hidden="true">↗</span>
                    </TrackedLink>
                  )}
                  {s.phone && (
                    <p className="mt-1 text-[0.95rem] text-muted">
                      Questions? Call{' '}
                      <a
                        href={telHref(s.phone)}
                        className="text-charcoal underline underline-offset-4"
                      >
                        {s.phone}
                      </a>
                    </p>
                  )}
                </>
              )}
            </div>

            <dl className="mt-10 divide-y divide-rule border-y border-rule">
              {details
                .filter(([, v]) => Boolean(v))
                .map(([k, v]) => (
                  <div key={k} className="grid grid-cols-[7rem_1fr] gap-4 py-3.5 text-[0.95rem]">
                    <dt className="text-muted">{k}</dt>
                    <dd>{v}</dd>
                  </div>
                ))}
              {pickup && (
                <div className="grid grid-cols-[7rem_1fr] gap-4 py-3.5 text-[0.95rem]">
                  <dt className="text-muted">Pickup</dt>
                  <dd className="whitespace-pre-line">{pickup}</dd>
                </div>
              )}
            </dl>
            {piece.instagramUrl && (
              <TrackedLink
                href={piece.instagramUrl}
                event={EVENTS.instagramClick}
                className="mt-5 inline-block text-sm underline underline-offset-4"
              >
                See it on Instagram
              </TrackedLink>
            )}
          </div>
        </div>
      </Container>

      {(piece.description || piece.restorationNotes) && (
        <Container size="default" className="mt-20 grid gap-12 md:grid-cols-2">
          {piece.description && (
            <section>
              <h2 className="mb-4 text-3xl">About this piece</h2>
              <RichText data={piece.description} />
            </section>
          )}
          {piece.restorationNotes && (
            <section>
              <h2 className="mb-4 text-3xl">Condition & restoration</h2>
              <RichText data={piece.restorationNotes} />
            </section>
          )}
        </Container>
      )}

      {before && images[0] && (
        <Container size="default" className="mt-20">
          <h2 className="mb-6 text-3xl">Where it started</h2>
          <BeforeAfter before={before} after={images[0]} label={piece.title} />
        </Container>
      )}

      {more.length > 0 && (
        <Container size="wide" className="mt-24">
          <div className="mb-10 flex items-end justify-between">
            <h2 className="text-4xl">More available pieces</h2>
            <Link
              href="/available-pieces"
              className="underline decoration-charcoal/30 underline-offset-[6px]"
            >
              See all
            </Link>
          </div>
          <div className="grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
            {more.map((p) => (
              <PieceCard key={p.id} piece={p} />
            ))}
          </div>
        </Container>
      )}

      <JsonLd
        data={[
          breadcrumbJsonLd(s.siteUrl, [
            { name: 'Home', path: '/' },
            { name: 'Available Pieces', path: '/available-pieces' },
            { name: piece.title, path: `/available-pieces/${piece.slug}` },
          ]),
          productJsonLd(s, piece),
        ].filter(Boolean)}
      />
    </>
  )
}
