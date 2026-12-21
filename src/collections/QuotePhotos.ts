import type { CollectionConfig } from 'payload'
import { isLoggedIn, nobody } from '../access'

/**
 * PRIVATE photos customers attach to quote requests. Only logged-in admins can
 * view them. They are never used on the public website.
 */
export const QuotePhotos: CollectionConfig = {
  slug: 'quote-photos',
  labels: { singular: 'Customer photo', plural: 'Customer photos (private)' },
  admin: {
    group: 'Inbox',
    description: 'Photos sent with quote requests. Private — not shown on the website.',
    hidden: false,
    defaultColumns: ['filename', 'createdAt'],
  },
  access: {
    read: isLoggedIn,
    create: nobody, // created only by the quote form on the server
    update: isLoggedIn,
    delete: isLoggedIn,
  },
  upload: {
    mimeTypes: ['image/jpeg', 'image/png', 'image/webp'],
    resizeOptions: { width: 2000, height: 2000, fit: 'inside', withoutEnlargement: true },
    adminThumbnail: 'thumbnail',
    imageSizes: [{ name: 'thumbnail', width: 300, height: 300, position: 'centre' }],
  },
  fields: [],
}
