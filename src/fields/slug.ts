import type { Field, FieldHook } from 'payload'

export function slugify(value: string): string {
  return value
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80)
}

const formatSlug =
  (fallbackField: string): FieldHook =>
  ({ value, data, originalDoc }) => {
    if (typeof value === 'string' && value.trim()) return slugify(value)
    const source = data?.[fallbackField] ?? originalDoc?.[fallbackField]
    if (typeof source === 'string' && source.trim()) return slugify(source)
    return value
  }

export function slugField(fallbackField = 'title'): Field {
  return {
    name: 'slug',
    label: 'Web address',
    type: 'text',
    index: true,
    unique: true,
    admin: {
      position: 'sidebar',
      description:
        'Filled in automatically from the title. Only change it if you know why — changing it breaks old links.',
    },
    hooks: { beforeValidate: [formatSlug(fallbackField)] },
  }
}
