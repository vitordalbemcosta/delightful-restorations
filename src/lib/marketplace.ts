import { furnitureTypeLabel } from '../config/furniture'

export type ListingInput = {
  title?: string | null
  price?: number | null
  hidePrice?: boolean | null
  shortDescription?: string | null
  materials?: string | null
  furnitureType?: string | null
  dimensions?: {
    width?: number | null
    depth?: number | null
    height?: number | null
    unit?: string | null
  } | null
  conditionText?: string | null
  pickup?: string | null
  url?: string | null
  city?: string | null
  state?: string | null
}

export function formatDimensions(d: ListingInput['dimensions']): string | undefined {
  if (!d) return undefined
  const unit = d.unit === 'cm' ? ' cm' : '"'
  const parts: string[] = []
  if (d.width) parts.push(`${d.width}${unit} W`)
  if (d.depth) parts.push(`${d.depth}${unit} D`)
  if (d.height) parts.push(`${d.height}${unit} H`)
  return parts.length ? parts.join(' × ') : undefined
}

/** Builds plain-text Facebook Marketplace listing copy from a piece. */
export function buildMarketplaceListing(p: ListingInput): { title: string; body: string } {
  const title = (p.title || '').slice(0, 100)
  const lines: string[] = []
  if (p.shortDescription) lines.push(p.shortDescription.trim(), '')
  const dims = formatDimensions(p.dimensions)
  if (dims) lines.push(`Size: ${dims}`)
  if (p.materials) lines.push(`Materials: ${p.materials}`)
  if (p.furnitureType) lines.push(`Type: ${furnitureTypeLabel(p.furnitureType) ?? p.furnitureType}`)
  if (!p.hidePrice && typeof p.price === 'number') {
    lines.push(`Price: $${p.price.toLocaleString('en-US')}`)
  }
  if (p.conditionText) lines.push('', `Condition & restoration: ${p.conditionText.trim()}`)
  const where = [p.city, p.state].filter(Boolean).join(', ')
  if (p.pickup) lines.push('', `Pickup: ${p.pickup.trim()}`)
  else if (where) lines.push('', `Pickup in ${where}.`)
  if (p.url) lines.push('', `More photos & details: ${p.url}`)
  return {
    title,
    body: lines
      .join('\n')
      .replace(/\n{3,}/g, '\n\n')
      .trim(),
  }
}
