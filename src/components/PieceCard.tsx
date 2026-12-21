import Link from 'next/link'
import type { Piece } from '../payload-types'
import { asMedia } from '../lib/data'
import { formatPrice } from '../lib/format'
import { MediaImage } from './MediaImage'
import { StatusBadge } from './StatusBadge'

export function PieceCard({ piece, priority }: { piece: Piece; priority?: boolean }) {
  const img = asMedia(piece.featuredImage)
  const price = formatPrice(piece.price, piece.hidePrice)
  const sold = piece.status === 'sold'
  return (
    <article className="group relative">
      <div className="relative aspect-[4/5] overflow-hidden bg-linen/40">
        <MediaImage
          media={img}
          size="card"
          fill
          priority={priority}
          sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 92vw"
          className={`transition-transform duration-700 ease-out group-hover:scale-[1.02] ${sold ? 'opacity-85' : ''}`}
        />
        <StatusBadge status={piece.status} className="absolute top-3 left-3" />
      </div>
      <div className="mt-4 flex items-baseline justify-between gap-4">
        <h3 className="text-[1.45rem] leading-tight">
          <Link href={`/available-pieces/${piece.slug}`} className="after:absolute after:inset-0">
            {piece.title}
          </Link>
        </h3>
        <p className="shrink-0 text-[0.95rem] text-charcoal tabular-nums">
          {sold ? (
            <span className="text-muted">Sold</span>
          ) : (
            (price ?? <span className="text-[0.85rem] text-muted">Price on request</span>)
          )}
        </p>
      </div>
      {piece.shortDescription && (
        <p className="mt-1.5 line-clamp-2 text-[0.95rem] leading-relaxed text-muted">
          {piece.shortDescription}
        </p>
      )}
    </article>
  )
}
