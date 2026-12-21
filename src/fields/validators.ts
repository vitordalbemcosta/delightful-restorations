export function optionalUrl(value: unknown): true | string {
  if (value === null || value === undefined || value === '') return true
  if (typeof value !== 'string') return 'Please paste a full link.'
  try {
    const u = new URL(value)
    if (u.protocol !== 'https:' && u.protocol !== 'http:') return 'Links must start with https://'
    return true
  } catch {
    return 'That does not look like a full link. It should start with https://'
  }
}
