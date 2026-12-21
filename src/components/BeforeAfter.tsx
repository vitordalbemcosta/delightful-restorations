'use client'

import { useId, useState } from 'react'
import type { Media } from '../payload-types'
import { MediaImage } from './MediaImage'

type Props = {
  before: Media | null
  after: Media | null
  /** Short description used in the accessible label, e.g. the project title. */
  label: string
  priority?: boolean
  sizes?: string
  aspect?: string
}

/**
 * Before/after comparison. A native range input drives the reveal so it works
 * with keyboard (arrow keys), screen readers and touch. Buttons below offer a
 * one-tap way to see each state fully, which is the most obvious option on phones.
 */
export function BeforeAfter({
  before,
  after,
  label,
  priority,
  sizes = '(min-width: 1024px) 80vw, 100vw',
  aspect = 'aspect-[4/5] sm:aspect-[4/3]',
}: Props) {
  const [pos, setPos] = useState(50)
  const id = useId()
  if (!before || !after) {
    return (
      <div className={`relative overflow-hidden bg-linen/40 ${aspect}`}>
        <MediaImage media={after ?? before} fill size="large" sizes={sizes} priority={priority} />
      </div>
    )
  }

  const btn = (value: number, text: string) => (
    <button
      type="button"
      onClick={() => setPos(value)}
      aria-pressed={pos === value}
      aria-controls={id}
      className={`min-h-11 flex-1 border px-4 text-[0.8rem] font-semibold tracking-[0.12em] uppercase transition-colors sm:flex-none ${
        pos === value
          ? 'border-charcoal bg-charcoal text-paper'
          : 'border-charcoal/25 bg-transparent text-charcoal hover:border-charcoal'
      }`}
    >
      {text}
    </button>
  )

  return (
    <div>
      <figure className={`relative overflow-hidden bg-linen/40 select-none ${aspect}`}>
        {/* After sits underneath; before is revealed from the left. */}
        <MediaImage
          media={after}
          fill
          size="large"
          sizes={sizes}
          priority={priority}
          alt={`After: ${after.alt || label}`}
        />
        <div
          className="absolute inset-0"
          style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}
          aria-hidden={pos === 0}
        >
          <MediaImage
            media={before}
            fill
            size="large"
            sizes={sizes}
            priority={priority}
            alt={`Before: ${before.alt || label}`}
          />
        </div>

        <span
          className="pointer-events-none absolute top-3 left-3 bg-paper/95 px-2.5 py-1 text-[0.7rem] font-semibold tracking-[0.16em] text-charcoal uppercase"
          style={{ opacity: pos > 8 ? 1 : 0 }}
        >
          Before
        </span>
        <span
          className="pointer-events-none absolute top-3 right-3 bg-charcoal px-2.5 py-1 text-[0.7rem] font-semibold tracking-[0.16em] text-paper uppercase"
          style={{ opacity: pos < 92 ? 1 : 0 }}
        >
          After
        </span>

        <input
          id={id}
          type="range"
          min={0}
          max={100}
          step={1}
          value={pos}
          onChange={(e) => setPos(Number(e.target.value))}
          aria-label={`Compare before and after: ${label}. Move left to see more of the after photo, right to see more of the before photo.`}
          aria-valuetext={`${pos}% before, ${100 - pos}% after`}
          className="ba-range absolute inset-0 z-10 h-full w-full opacity-100"
          style={{ touchAction: 'pan-y' }}
        />
        <div
          className="ba-handle pointer-events-none absolute inset-y-0 z-0"
          style={{ left: `${pos}%` }}
          aria-hidden="true"
        >
          <div className="absolute inset-y-0 -ml-px w-0.5 bg-paper shadow-[0_0_0_1px_rgba(32,33,30,0.15)]" />
          <div className="ba-knob absolute top-1/2 -ml-5 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-paper text-charcoal shadow-md">
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
              <path d="M6 4L2 9l4 5M12 4l4 5-4 5" stroke="currentColor" strokeWidth="1.5" />
            </svg>
          </div>
        </div>
        <figcaption className="sr-only">Before and after photos of {label}</figcaption>
      </figure>
      <div className="mt-3 flex gap-2" role="group" aria-label="Choose a view">
        {btn(100, 'Before')}
        {btn(50, 'Compare')}
        {btn(0, 'After')}
      </div>
    </div>
  )
}
