'use client'

import { useState } from 'react'
import type { Media } from '../payload-types'
import { MediaImage } from './MediaImage'

/** Product-style gallery: one large photo plus thumbnails. Works with keyboard and touch. */
export function Gallery({
  images,
  title,
  priority,
}: {
  images: Media[]
  title: string
  priority?: boolean
}) {
  const [active, setActive] = useState(0)
  if (images.length === 0) {
    return (
      <div className="relative aspect-[4/5] bg-linen/40">
        <MediaImage media={null} fill sizes="100vw" />
      </div>
    )
  }
  const current = images[Math.min(active, images.length - 1)]
  return (
    <div>
      <div className="relative aspect-[4/5] overflow-hidden bg-linen/40 sm:aspect-[5/6]">
        <MediaImage
          media={current}
          fill
          size="large"
          priority={priority && active === 0}
          sizes="(min-width: 1024px) 58vw, 100vw"
        />
        {images.length > 1 && (
          <p
            className="absolute right-3 bottom-3 bg-paper/90 px-2 py-0.5 text-xs tabular-nums"
            aria-live="polite"
          >
            {active + 1} / {images.length}
          </p>
        )}
      </div>
      {images.length > 1 && (
        <ul className="mt-3 flex gap-2 overflow-x-auto pb-1" aria-label={`Photos of ${title}`}>
          {images.map((img, i) => (
            <li key={img.id} className="shrink-0">
              <button
                type="button"
                onClick={() => setActive(i)}
                aria-label={`Show photo ${i + 1}: ${img.alt}`}
                aria-current={i === active}
                className={`relative block h-20 w-16 overflow-hidden bg-linen/40 sm:h-24 sm:w-20 ${i === active ? 'ring-2 ring-charcoal ring-offset-2 ring-offset-ivory' : 'opacity-75 hover:opacity-100'}`}
              >
                <MediaImage media={img} fill size="thumbnail" sizes="80px" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
