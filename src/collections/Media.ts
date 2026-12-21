import type { CollectionConfig } from 'payload'
import { anyone, isLoggedIn } from '../access'
import { blurPlaceholder } from '../hooks/blurPlaceholder'

/**
 * Public photos for the website. Several sizes are generated automatically so
 * phones never download the full-size original. Location (GPS) data is removed
 * when photos are processed.
 */
export const Media: CollectionConfig = {
  slug: 'media',
  labels: { singular: 'Photo', plural: 'Photos' },
  admin: {
    group: 'Website',
    description:
      'Photos used on the public website. Customer quote photos are kept separately and privately.',
    defaultColumns: ['filename', 'alt', 'updatedAt'],
  },
  access: { read: anyone, create: isLoggedIn, update: isLoggedIn, delete: isLoggedIn },
  hooks: { beforeChange: [blurPlaceholder] },
  upload: {
    mimeTypes: ['image/jpeg', 'image/png', 'image/webp', 'image/avif'],
    // Shrink very large originals and strip metadata (including GPS location).
    resizeOptions: { width: 2400, height: 2400, fit: 'inside', withoutEnlargement: true },
    formatOptions: { format: 'webp', options: { quality: 85 } },
    focalPoint: true,
    crop: true,
    adminThumbnail: 'thumbnail',
    imageSizes: [
      {
        name: 'thumbnail',
        width: 400,
        height: 400,
        position: 'centre',
        formatOptions: { format: 'webp', options: { quality: 75 } },
      },
      {
        name: 'card',
        width: 800,
        height: 1000,
        position: 'centre',
        formatOptions: { format: 'webp', options: { quality: 78 } },
      },
      {
        name: 'medium',
        width: 1200,
        withoutEnlargement: true,
        formatOptions: { format: 'webp', options: { quality: 80 } },
      },
      {
        name: 'large',
        width: 1800,
        withoutEnlargement: true,
        formatOptions: { format: 'webp', options: { quality: 80 } },
      },
      {
        name: 'og',
        width: 1200,
        height: 630,
        position: 'centre',
        formatOptions: { format: 'jpeg', options: { quality: 80 } },
      },
    ],
  },
  fields: [
    {
      name: 'alt',
      label: 'Describe this photo',
      type: 'text',
      required: true,
      admin: {
        description:
          'A short description for people using screen readers and for Google, e.g. "Walnut dresser after refinishing, front view".',
      },
    },
    {
      name: 'blurDataURL',
      type: 'text',
      admin: { hidden: true },
    },
    {
      name: 'isPlaceholder',
      label: 'Demo placeholder',
      type: 'checkbox',
      defaultValue: false,
      admin: {
        position: 'sidebar',
        description: 'Ticked for sample photos created by the demo content. Safe to delete.',
      },
    },
  ],
}
