import type { Media } from '../payload-types'

/** Narrow a Payload relationship value to a populated Media doc. */
export function asMedia(value: unknown): Media | null {
  if (value && typeof value === 'object' && 'url' in value) return value as Media
  return null
}

export function asMediaList(value: unknown): Media[] {
  if (!Array.isArray(value)) return []
  return value.map(asMedia).filter((m): m is Media => Boolean(m))
}
