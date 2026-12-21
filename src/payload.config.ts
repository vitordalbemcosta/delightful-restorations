import { postgresAdapter } from '@payloadcms/db-postgres'
import { resendAdapter } from '@payloadcms/email-resend'
import {
  BoldFeature,
  HeadingFeature,
  ItalicFeature,
  LinkFeature,
  OrderedListFeature,
  ParagraphFeature,
  UnorderedListFeature,
  lexicalEditor,
} from '@payloadcms/richtext-lexical'
import { vercelBlobStorage } from '@payloadcms/storage-vercel-blob'
import path from 'path'
import { buildConfig } from 'payload'
import sharp from 'sharp'
import { fileURLToPath } from 'url'

import { Media } from './collections/Media'
import { Pieces } from './collections/Pieces'
import { Projects } from './collections/Projects'
import { QuotePhotos } from './collections/QuotePhotos'
import { QuoteRequests } from './collections/QuoteRequests'
import { Services } from './collections/Services'
import { Testimonials } from './collections/Testimonials'
import { Users } from './collections/Users'
import { Homepage } from './globals/Homepage'
import { PageText } from './globals/PageText'
import { SeoSettings } from './globals/SeoSettings'
import { SiteSettings } from './globals/SiteSettings'
import { BRAND_NAME } from './config/defaults'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

const blobToken = process.env.BLOB_READ_WRITE_TOKEN
const emailConfigured = Boolean(process.env.RESEND_API_KEY && process.env.EMAIL_FROM)

if (!process.env.PAYLOAD_SECRET && process.env.NODE_ENV === 'production') {
  // Fail loudly rather than run production with an empty secret.
  throw new Error('PAYLOAD_SECRET is not set. See .env.example.')
}

export default buildConfig({
  serverURL: process.env.NEXT_PUBLIC_SITE_URL || undefined,
  admin: {
    user: Users.slug,
    avatar: 'default',
    meta: {
      titleSuffix: ' — Website admin',
      robots: 'noindex, nofollow',
    },
    importMap: { baseDir: path.resolve(dirname) },
    components: {
      beforeDashboard: ['/components/admin/Welcome#Welcome'],
    },
    dateFormat: 'MMMM d, yyyy',
  },
  collections: [QuoteRequests, QuotePhotos, Pieces, Projects, Services, Testimonials, Media, Users],
  globals: [Homepage, PageText, SiteSettings, SeoSettings],
  editor: lexicalEditor({
    features: () => [
      ParagraphFeature(),
      HeadingFeature({ enabledHeadingSizes: ['h2', 'h3'] }),
      BoldFeature(),
      ItalicFeature(),
      UnorderedListFeature(),
      OrderedListFeature(),
      LinkFeature({ enabledCollections: ['pieces', 'projects'] }),
    ],
  }),
  secret: process.env.PAYLOAD_SECRET || 'dev-only-insecure-secret',
  typescript: { outputFile: path.resolve(dirname, 'payload-types.ts') },
  db: postgresAdapter({
    pool: { connectionString: process.env.DATABASE_URL || '' },
    // Development uses automatic schema sync; production uses migrations in src/migrations.
    migrationDir: path.resolve(dirname, 'migrations'),
  }),
  email: emailConfigured
    ? resendAdapter({
        apiKey: process.env.RESEND_API_KEY || '',
        defaultFromAddress: process.env.EMAIL_FROM || '',
        defaultFromName: process.env.EMAIL_FROM_NAME || BRAND_NAME,
      })
    : undefined,
  sharp,
  upload: {
    limits: { fileSize: 25_000_000 }, // 25 MB per admin upload (phones make big photos)
  },
  graphQL: { disable: true },
  plugins: [
    vercelBlobStorage({
      enabled: Boolean(blobToken),
      token: blobToken,
      // Keep the database schema the same with or without a token, so migrations
      // made locally include the storage "prefix" column that production needs.
      alwaysInsertFields: true,
      addRandomSuffix: true,
      // Admin uploads go straight from the browser to Blob storage, avoiding
      // Vercel's 4.5 MB request limit for large phone photos.
      clientUploads: true,
      collections: {
        media: { prefix: 'media' },
        'quote-photos': { prefix: 'private/quote-photos' },
      },
    }),
  ],
})
