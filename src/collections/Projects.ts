import type { CollectionConfig } from 'payload'
import { isLoggedIn, publishedOrLoggedIn } from '../access'
import { FURNITURE_TYPES } from '../config/furniture'
import { seoFields } from '../fields/seo'
import { slugField } from '../fields/slug'
import { revalidateCollection, revalidateCollectionDelete } from '../hooks/revalidate'

export const Projects: CollectionConfig = {
  slug: 'projects',
  labels: { singular: 'Before & after project', plural: 'Before & after projects' },
  admin: {
    group: 'Website',
    useAsTitle: 'title',
    defaultColumns: ['title', 'featured', 'completionDate', 'updatedAt'],
    description:
      'Your portfolio. Each project shows a transformation — before photos, after photos and the story.',
    preview: (doc) => (doc?.slug ? `/portfolio/${doc.slug}` : null),
  },
  versions: { drafts: { autosave: false }, maxPerDoc: 20 },
  access: { read: publishedOrLoggedIn, create: isLoggedIn, update: isLoggedIn, delete: isLoggedIn },
  defaultSort: '-completionDate',
  hooks: {
    afterChange: [revalidateCollection('/portfolio')],
    afterDelete: [revalidateCollectionDelete('/portfolio')],
  },
  fields: [
    {
      name: 'title',
      label: 'Project name',
      type: 'text',
      required: true,
      admin: { description: 'e.g. "Mid-century dresser, refinished in natural walnut"' },
    },
    {
      name: 'featured',
      label: 'Show on the homepage',
      type: 'checkbox',
      defaultValue: false,
      admin: { position: 'sidebar' },
    },
    slugField('title'),
    {
      name: 'isDemo',
      label: 'Demo content',
      type: 'checkbox',
      defaultValue: false,
      admin: { position: 'sidebar', description: 'Sample content. Delete it before launch.' },
    },
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Photos',
          fields: [
            {
              name: 'beforeImages',
              label: 'Before photos',
              type: 'upload',
              relationTo: 'media',
              hasMany: true,
              maxRows: 12,
              admin: {
                description:
                  'The first before photo is paired with the first after photo in the slider. Try to shoot both from the same angle.',
              },
            },
            {
              name: 'afterImages',
              label: 'After photos',
              type: 'upload',
              relationTo: 'media',
              hasMany: true,
              required: true,
              minRows: 1,
              maxRows: 12,
            },
            {
              name: 'gallery',
              label: 'In-progress / detail photos (optional)',
              type: 'upload',
              relationTo: 'media',
              hasMany: true,
              maxRows: 16,
            },
          ],
        },
        {
          label: 'The story',
          fields: [
            {
              name: 'summary',
              label: 'Short summary',
              type: 'textarea',
              maxLength: 240,
              admin: { description: 'One or two sentences shown on the portfolio page.' },
            },
            {
              name: 'story',
              label: 'Full project story',
              type: 'richText',
              admin: {
                description:
                  'What it looked like, what you did and why. Write it like you would tell a friend.',
              },
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'furnitureType',
                  label: 'Type of furniture',
                  type: 'select',
                  options: [...FURNITURE_TYPES],
                  admin: { width: '50%' },
                },
                { name: 'materials', label: 'Materials', type: 'text', admin: { width: '50%' } },
              ],
            },
            {
              name: 'workPerformed',
              label: 'Work performed',
              type: 'textarea',
              admin: {
                description:
                  'One item per line, e.g.\nStripped the old finish\nRepaired loose joints\nNew brass pulls',
              },
            },
            { name: 'finish', label: 'Finish / color (optional)', type: 'text' },
            {
              name: 'completionDate',
              label: 'Date finished (optional)',
              type: 'date',
              admin: { date: { pickerAppearance: 'dayOnly' } },
            },
            {
              name: 'relatedPiece',
              label: 'Is this piece for sale on the site?',
              type: 'relationship',
              relationTo: 'pieces',
              admin: {
                description: 'Optional. Link it to the matching piece so visitors can find it.',
              },
            },
          ],
        },
        { label: 'Search & sharing', fields: seoFields() },
      ],
    },
  ],
}
