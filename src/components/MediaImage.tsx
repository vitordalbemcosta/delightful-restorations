import Image from 'next/image'
import type { Media } from '../payload-types'

type SizeName = 'thumbnail' | 'card' | 'medium' | 'large'

type Props = {
  media: Media | null | undefined
  /** Which generated size to use as the source; next/image then builds a responsive srcset from it. */
  size?: SizeName
  sizes: string
  className?: string
  priority?: boolean
  /** Fill the parent (parent must be positioned and sized). */
  fill?: boolean
  alt?: string
  placeholderLabel?: string
}

/** Payload returns absolute URLs for locally stored files; next/image needs them relative. */
export function normalizeMediaUrl(url: string): string {
  const m = url.match(/^https?:\/\/[^/]+(\/api\/media\/file\/.*)$/)
  return m ? m[1] : url
}

function pickSource(media: Media, size: SizeName) {
  const order: SizeName[] =
    size === 'thumbnail'
      ? ['thumbnail', 'card', 'medium', 'large']
      : size === 'card'
        ? ['card', 'medium', 'large']
        : size === 'medium'
          ? ['medium', 'large']
          : ['large', 'medium']
  for (const s of order) {
    const v = media.sizes?.[s]
    if (v?.url && v.width && v.height)
      return { url: normalizeMediaUrl(v.url), width: v.width, height: v.height }
  }
  return {
    url: normalizeMediaUrl(media.url ?? ''),
    width: media.width ?? 1600,
    height: media.height ?? 1200,
  }
}

/** Responsive image from Payload media, with a clearly labelled placeholder when missing. */
export function MediaImage({
  media,
  size = 'large',
  sizes,
  className = '',
  priority,
  fill,
  alt,
  placeholderLabel,
}: Props) {
  if (!media?.url) {
    return <PhotoPlaceholder label={placeholderLabel} className={className} fill={fill} />
  }
  const src = pickSource(media, size)
  const common = {
    src: src.url,
    alt: alt ?? media.alt ?? '',
    sizes,
    priority,
    className,
    ...(media.blurDataURL ? { placeholder: 'blur' as const, blurDataURL: media.blurDataURL } : {}),
  }
  if (fill) return <Image {...common} alt={common.alt} fill style={{ objectFit: 'cover' }} />
  return <Image {...common} alt={common.alt} width={src.width} height={src.height} />
}

export function PhotoPlaceholder({
  label = 'Photo coming soon',
  className = '',
  fill,
}: {
  label?: string
  className?: string
  fill?: boolean
}) {
  return (
    <div
      role="img"
      aria-label={`Placeholder: ${label}`}
      className={`flex items-center justify-center bg-linen/60 text-center ${fill ? 'absolute inset-0' : 'aspect-[4/5] w-full'} ${className}`}
    >
      <span className="eyebrow px-4 text-charcoal/80">{label}</span>
    </div>
  )
}
