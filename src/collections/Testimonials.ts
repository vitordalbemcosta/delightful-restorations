import type { CollectionConfig } from 'payload'
import { isLoggedIn } from '../access'
import { revalidateEverythingCollection } from '../hooks/revalidate'

export const Testimonials: CollectionConfig = {
  slug: 'testimonials',
  labels: { singular: 'Customer kind word', plural: 'Customer kind words' },
  admin: {
    group: 'Website',
    useAsTitle: 'name',
    defaultColumns: ['name', 'published', 'updatedAt'],
    description:
      'Real quotes from real customers, used only with their permission. Nothing appears until you tick "Show on website".',
  },
  access: {
    read: ({ req }) => (req.user ? true : { published: { equals: true } }),
    create: isLoggedIn,
    update: isLoggedIn,
    delete: isLoggedIn,
  },
  hooks: { afterChange: [revalidateEverythingCollection] },
  fields: [
    { name: 'quote', label: 'What they said', type: 'textarea', required: true },
    {
      name: 'name',
      label: 'Their name (as they agreed to be named)',
      type: 'text',
      required: true,
      admin: { description: 'e.g. "Sarah K." or "Sarah, Highland Park"' },
    },
    {
      name: 'context',
      label: 'Context (optional)',
      type: 'text',
      admin: { description: 'e.g. "Dresser refinishing"' },
    },
    {
      name: 'project',
      label: 'Related project (optional)',
      type: 'relationship',
      relationTo: 'projects',
    },
    {
      name: 'permissionConfirmed',
      label: 'The customer gave permission to publish this',
      type: 'checkbox',
      defaultValue: false,
      admin: { position: 'sidebar' },
    },
    {
      name: 'published',
      label: 'Show on website',
      type: 'checkbox',
      defaultValue: false,
      admin: { position: 'sidebar' },
      validate: (value: unknown, { siblingData }: { siblingData: Record<string, unknown> }) =>
        value && !siblingData?.permissionConfirmed
          ? 'Please confirm the customer gave permission before publishing.'
          : true,
    },
  ],
}
