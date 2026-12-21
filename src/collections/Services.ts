import type { CollectionConfig } from 'payload'
import { isLoggedIn } from '../access'
import { revalidateEverythingCollection } from '../hooks/revalidate'

export const Services: CollectionConfig = {
  slug: 'services',
  labels: { singular: 'Service', plural: 'Services' },
  admin: {
    group: 'Website',
    useAsTitle: 'name',
    defaultColumns: ['name', 'showOnWebsite', 'order'],
    description:
      'The work you take on. Only services with "Show on website" ticked appear publicly.',
  },
  access: {
    read: ({ req }) => (req.user ? true : { showOnWebsite: { equals: true } }),
    create: isLoggedIn,
    update: isLoggedIn,
    delete: isLoggedIn,
  },
  defaultSort: 'order',
  hooks: { afterChange: [revalidateEverythingCollection] },
  fields: [
    { name: 'name', label: 'Service name', type: 'text', required: true },
    {
      name: 'showOnWebsite',
      label: 'I offer this — show it on the website',
      type: 'checkbox',
      defaultValue: false,
      admin: {
        position: 'sidebar',
        description: 'Leave unticked for anything you do not want to promise yet.',
      },
    },
    {
      name: 'order',
      label: 'Order on the page',
      type: 'number',
      defaultValue: 10,
      admin: { position: 'sidebar', description: 'Lower numbers show first.' },
    },
    {
      name: 'summary',
      label: 'Short description',
      type: 'textarea',
      required: true,
      maxLength: 300,
      admin: { description: 'Two or three plain sentences.' },
    },
    {
      name: 'details',
      label: 'What it can include (optional)',
      type: 'textarea',
      admin: { description: 'One item per line.' },
    },
    {
      name: 'image',
      label: 'Photo (optional)',
      type: 'upload',
      relationTo: 'media',
    },
  ],
}
