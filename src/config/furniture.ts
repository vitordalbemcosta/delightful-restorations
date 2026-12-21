/** Shared list of furniture types used by pieces, projects and the quote form. */
export const FURNITURE_TYPES = [
  { label: 'Dresser / chest of drawers', value: 'dresser' },
  { label: 'Nightstand', value: 'nightstand' },
  { label: 'Sideboard / buffet / credenza', value: 'sideboard' },
  { label: 'Dining table', value: 'dining-table' },
  { label: 'Coffee or side table', value: 'side-table' },
  { label: 'Desk', value: 'desk' },
  { label: 'Chair', value: 'chair' },
  { label: 'Bench or stool', value: 'bench' },
  { label: 'Cabinet or hutch', value: 'cabinet' },
  { label: 'Bookcase or shelving', value: 'bookcase' },
  { label: 'Bed frame or headboard', value: 'bed' },
  { label: 'Mirror', value: 'mirror' },
  { label: 'Other', value: 'other' },
] as const

export type FurnitureType = (typeof FURNITURE_TYPES)[number]['value']

export function furnitureTypeLabel(value?: string | null): string | undefined {
  if (!value) return undefined
  return FURNITURE_TYPES.find((t) => t.value === value)?.label
}

/** Short, human plural labels for filters on the inventory page. */
export const FURNITURE_FILTER_LABELS: Record<string, string> = {
  dresser: 'Dressers',
  nightstand: 'Nightstands',
  sideboard: 'Sideboards',
  'dining-table': 'Dining tables',
  'side-table': 'Coffee & side tables',
  desk: 'Desks',
  chair: 'Chairs',
  bench: 'Benches & stools',
  cabinet: 'Cabinets',
  bookcase: 'Bookcases',
  bed: 'Beds',
  mirror: 'Mirrors',
  other: 'Other',
}
