import type { CollectionConfig } from 'payload'
import { isLoggedIn, publishedOrLoggedIn } from '../access'
import { FURNITURE_TYPES } from '../config/furniture'
import { seoFields } from '../fields/seo'
import { slugField } from '../fields/slug'
import { optionalUrl } from '../fields/validators'
import { revalidateCollection, revalidateCollectionDelete } from '../hooks/revalidate'

export const Pieces: CollectionConfig = {
  slug: 'pieces',
  labels: { singular: 'Piece for sale', plural: 'Pieces for sale' },
  admin: {
    group: 'Website',
    useAsTitle: 'title',
    defaultColumns: ['title', 'status', 'price', 'featured', 'updatedAt'],
    description:
      'Restored furniture you are selling (or have sold). Sold pieces stay on the site as part of your portfolio.',
    listSearchableFields: ['title', 'shortDescription'],
    preview: (doc) => (doc?.slug ? `/available-pieces/${doc.slug}` : null),
  },
  versions: { drafts: { autosave: false }, maxPerDoc: 20 },
  access: {
    read: publishedOrLoggedIn,
    create: isLoggedIn,
    update: isLoggedIn,
    delete: isLoggedIn,
  },
  defaultSort: '-updatedAt',
  hooks: {
    afterChange: [revalidateCollection('/available-pieces')],
    afterDelete: [revalidateCollectionDelete('/available-pieces')],
  },
  fields: [
    {
      name: 'title',
      label: 'Name of the piece',
      type: 'text',
      required: true,
      admin: { description: 'e.g. "1960s Walnut Six-Drawer Dresser"' },
    },
    {
      name: 'status',
      label: 'Is this piece available, reserved or sold?',
      type: 'select',
      required: true,
      defaultValue: 'available',
      // Avoid clashing with the "_status" enum Payload creates for drafts.
      enumName: 'enum_pieces_sale_status',
      options: [
        { label: 'Available', value: 'available' },
        { label: 'Reserved', value: 'reserved' },
        { label: 'Sold', value: 'sold' },
      ],
      admin: {
        position: 'sidebar',
        description:
          'Sold pieces stay on the website marked SOLD, so they still show off your work.',
      },
    },
    {
      name: 'featured',
      label: 'Show on the homepage',
      type: 'checkbox',
      defaultValue: false,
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
          label: 'About the piece',
          fields: [
            {
              name: 'shortDescription',
              label: 'One-line description',
              type: 'textarea',
              maxLength: 220,
              admin: {
                description: 'Shown under the photo on the inventory page. One or two sentences.',
              },
            },
            {
              name: 'description',
              label: 'Full description',
              type: 'richText',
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
                {
                  name: 'materials',
                  label: 'Materials',
                  type: 'text',
                  admin: {
                    width: '50%',
                    description: 'e.g. "Walnut veneer, solid oak, brass pulls"',
                  },
                },
              ],
            },
            {
              name: 'dimensions',
              label: 'Size',
              type: 'group',
              admin: { description: 'Leave blank if you have not measured yet.' },
              fields: [
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'width',
                      label: 'Width',
                      type: 'number',
                      min: 0,
                      admin: { width: '25%' },
                    },
                    {
                      name: 'depth',
                      label: 'Depth',
                      type: 'number',
                      min: 0,
                      admin: { width: '25%' },
                    },
                    {
                      name: 'height',
                      label: 'Height',
                      type: 'number',
                      min: 0,
                      admin: { width: '25%' },
                    },
                    {
                      name: 'unit',
                      label: 'Unit',
                      type: 'select',
                      defaultValue: 'in',
                      options: [
                        { label: 'inches', value: 'in' },
                        { label: 'cm', value: 'cm' },
                      ],
                      admin: { width: '25%' },
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          label: 'Photos',
          fields: [
            {
              name: 'featuredImage',
              label: 'Main photo',
              type: 'upload',
              relationTo: 'media',
              required: true,
              admin: {
                description: 'The photo shown first. A straight-on, well-lit photo works best.',
              },
            },
            {
              name: 'gallery',
              label: 'More photos',
              type: 'upload',
              relationTo: 'media',
              hasMany: true,
              maxRows: 16,
              admin: {
                description: 'Details, drawers, hardware, the back, close-ups of the finish.',
              },
            },
            {
              name: 'beforeImage',
              label: '"Before" photo (optional)',
              type: 'upload',
              relationTo: 'media',
              admin: {
                description: 'If you have a photo from before you restored it, add it here.',
              },
            },
          ],
        },
        {
          label: 'Restoration story',
          fields: [
            {
              name: 'restorationNotes',
              label: 'Condition & restoration notes',
              type: 'richText',
              admin: {
                description:
                  'What you did and its current condition — honest notes build trust (e.g. "minor wear on the left leg, kept for character").',
              },
            },
            {
              name: 'dateCompleted',
              label: 'Date finished',
              type: 'date',
              admin: { date: { pickerAppearance: 'dayOnly' } },
            },
          ],
        },
        {
          label: 'Price & selling',
          fields: [
            {
              type: 'row',
              fields: [
                {
                  name: 'price',
                  label: 'Price (USD)',
                  type: 'number',
                  min: 0,
                  admin: { width: '50%', description: 'Numbers only, e.g. 650' },
                },
                {
                  name: 'hidePrice',
                  label: 'Hide the price ("Ask for price")',
                  type: 'checkbox',
                  defaultValue: false,
                  admin: { width: '50%' },
                },
              ],
            },
            {
              name: 'pickupDeliveryInformation',
              label: 'Pickup / delivery for this piece',
              type: 'textarea',
              admin: { description: 'Leave blank to use the default text from Site Settings.' },
            },
            {
              name: 'marketplaceUrl',
              label: 'Facebook Marketplace listing link',
              type: 'text',
              validate: optionalUrl,
              admin: { description: 'Optional. Paste the link to this piece on Marketplace.' },
            },
            {
              name: 'instagramUrl',
              label: 'Instagram post link',
              type: 'text',
              validate: optionalUrl,
            },
            {
              name: 'marketplaceHelper',
              type: 'ui',
              admin: {
                components: { Field: '/components/admin/MarketplaceHelper#MarketplaceHelper' },
              },
            },
          ],
        },
        { label: 'Search & sharing', fields: seoFields() },
      ],
    },
  ],
}
