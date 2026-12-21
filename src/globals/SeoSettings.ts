import type { GlobalConfig } from 'payload'
import { anyone, isLoggedIn } from '../access'
import { revalidateEverything } from '../hooks/revalidate'

export const SeoSettings: GlobalConfig = {
  slug: 'seo-settings',
  label: 'Google & sharing',
  admin: {
    group: 'Settings',
    description:
      'How your site appears in Google and when shared on Facebook or Instagram. The defaults are fine to start.',
  },
  access: { read: anyone, update: isLoggedIn },
  hooks: { afterChange: [revalidateEverything] },
  fields: [
    {
      name: 'homeTitle',
      label: 'Homepage title in Google',
      type: 'text',
      defaultValue: 'Furniture Restoration & Refinishing in Saint Paul, MN',
      maxLength: 70,
      admin: { description: 'The business name is added to the end automatically.' },
    },
    {
      name: 'homeDescription',
      label: 'Homepage description in Google',
      type: 'textarea',
      maxLength: 200,
      defaultValue:
        'Hand-restored vintage furniture and furniture refinishing in Saint Paul, Minnesota. Browse restored pieces or send photos of your own for a quote.',
    },
    {
      name: 'defaultSocialImage',
      label: 'Default link-preview image',
      type: 'upload',
      relationTo: 'media',
      admin: {
        description: 'Shown when a page without its own photo is shared. 1200 × 630 is ideal.',
      },
    },
    {
      name: 'googleVerification',
      label: 'Google Search Console verification code',
      type: 'text',
      admin: {
        description:
          'Only the code from the HTML-tag method (the part inside content="…"). See LOCAL_SEO_SETUP.md.',
      },
    },
    {
      name: 'noIndex',
      label: 'Hide the whole site from Google (temporary)',
      type: 'checkbox',
      defaultValue: false,
      admin: {
        description: 'Use only while the site is unfinished. Remember to turn it off at launch.',
      },
    },
  ],
}
