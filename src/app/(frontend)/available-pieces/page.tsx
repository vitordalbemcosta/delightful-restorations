import type { Metadata } from 'next'
import { Suspense } from 'react'
import { Button } from '@/components/Button'
import { Container } from '@/components/Container'
import { InventoryGrid } from '@/components/InventoryGrid'
import { JsonLd } from '@/components/JsonLd'
import { PieceCard } from '@/components/PieceCard'
import { SectionHeading } from '@/components/SectionHeading'
import { getPieces, getSiteSettings } from '@/lib/data'
import { breadcrumbJsonLd } from '@/lib/jsonld'
import { buildMetadata } from '@/lib/seo'

export const revalidate = 3600

export async function generateMetadata(): Promise<Metadata> {
  const s = await getSiteSettings()
  return buildMetadata({
    title: `Restored Vintage Furniture for Sale in ${s.city}, ${s.state}`,
    description: `One-of-a-kind restored and refinished vintage furniture, available in ${s.city}, ${s.state}. Dressers, tables, chairs and more — each piece finished by hand.`,
    path: '/available-pieces',
  })
}

export default async function AvailablePiecesPage() {
  const [pieces, s] = await Promise.all([getPieces(), getSiteSettings()])
  const items = pieces.map((p, i) => ({
    id: p.id,
    status: p.status,
    furnitureType: p.furnitureType,
    node: <PieceCard piece={p} priority={i < 3} />,
  }))
  return (
    <Container size="wide" className="pt-12 sm:pt-20">
      <SectionHeading
        as="h1"
        eyebrow="Available pieces"
        title="Restored vintage furniture."
        intro={`Each piece is cleaned, repaired and refinished by hand in ${s.city}. When it’s gone, it’s gone.`}
        className="mb-12"
      />
      <Suspense
        fallback={
          <div className="grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
            {items
              .filter((i) => i.status !== 'sold')
              .map((i) => (
                <div key={i.id}>{i.node}</div>
              ))}
          </div>
        }
      >
        <InventoryGrid items={items} />
      </Suspense>
      <div className="mt-24 border-t border-rule pt-12 text-center">
        <h2 className="text-4xl">Have something of your own?</h2>
        <p className="mt-3 text-muted">Send photos of a piece you’d like restored.</p>
        <div className="mt-6">
          <Button href="/request-a-quote">Request a Quote</Button>
        </div>
      </div>
      <JsonLd
        data={breadcrumbJsonLd(s.siteUrl, [
          { name: 'Home', path: '/' },
          { name: 'Available Pieces', path: '/available-pieces' },
        ])}
      />
    </Container>
  )
}
