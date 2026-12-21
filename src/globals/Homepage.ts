import type { GlobalConfig } from 'payload'
import { anyone, isLoggedIn } from '../access'
import { revalidateEverything } from '../hooks/revalidate'

export const HOMEPAGE_DEFAULTS = {
  heroHeadline: 'Old pieces, beautifully reimagined.',
  heroText:
    'One-of-a-kind restored vintage furniture, plus restoration and refinishing for your own pieces, in Saint Paul, Minnesota.',
  heroPrimaryLabel: 'Restore Your Furniture',
  heroSecondaryLabel: 'Shop Available Pieces',
  restoreHeading: 'Have a piece to restore?',
  restoreText:
    'Send a few photos of the dresser, table or chair you can’t part with. I’ll tell you what’s possible and what it would take.',
  shopHeading: 'Looking for something unique?',
  shopText: 'Restored pieces, finished by hand and ready for a new home. Each one is the only one.',
  tradeHeading: 'For designers, vintage shops & dealers.',
  tradeText:
    'Open to working with interior designers, antique and vintage shops, resellers, property stylists and other local businesses on pieces that need a second life.',
  aboutHeading: 'Furniture worth keeping.',
  aboutText:
    'A small, independent studio in Saint Paul. Every piece is worked on by hand, one at a time, with the goal of keeping what makes it good and fixing what doesn’t.',
  finalHeading: 'Have a piece worth saving?',
  finalText: 'Send photos. It only takes a few minutes.',
  process: [
    { title: 'Send photos', text: 'A few pictures and rough measurements are enough to start.' },
    {
      title: 'Discuss the vision',
      text: 'We talk through finish, color, repairs and how you use the piece.',
    },
    { title: 'Receive an estimate', text: 'You get a clear estimate before any work begins.' },
    {
      title: 'Transformation begins',
      text: 'Your piece is restored by hand, with updates along the way.',
    },
  ],
}

export const Homepage: GlobalConfig = {
  slug: 'homepage',
  label: 'Homepage',
  admin: {
    group: 'Website',
    description:
      'Words and photos on the homepage. Projects and pieces appear automatically when you tick "Show on the homepage".',
  },
  access: { read: anyone, update: isLoggedIn },
  hooks: { afterChange: [revalidateEverything] },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Top of page',
          fields: [
            {
              name: 'heroHeadline',
              label: 'Headline',
              type: 'text',
              defaultValue: HOMEPAGE_DEFAULTS.heroHeadline,
            },
            {
              name: 'heroText',
              label: 'Text under the headline',
              type: 'textarea',
              defaultValue: HOMEPAGE_DEFAULTS.heroText,
            },
            {
              name: 'heroImage',
              label: 'Large photo',
              type: 'upload',
              relationTo: 'media',
              admin: {
                description: 'Your best finished piece. Wide (landscape) photos work best.',
              },
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'heroPrimaryLabel',
                  label: 'Restoration button text',
                  type: 'text',
                  defaultValue: HOMEPAGE_DEFAULTS.heroPrimaryLabel,
                  admin: { width: '50%' },
                },
                {
                  name: 'heroSecondaryLabel',
                  label: 'Shop button text (shown first)',
                  type: 'text',
                  defaultValue: HOMEPAGE_DEFAULTS.heroSecondaryLabel,
                  admin: { width: '50%' },
                },
              ],
            },
          ],
        },
        {
          label: 'Before & after',
          fields: [
            {
              name: 'featuredProject',
              label: 'Big before & after project',
              type: 'relationship',
              relationTo: 'projects',
              admin: {
                description:
                  'Pick the project with your most striking transformation. If empty, the newest featured project is used.',
              },
            },
          ],
        },
        {
          label: 'Two ways to work together',
          fields: [
            {
              name: 'restoreHeading',
              label: '"Restore" heading',
              type: 'text',
              defaultValue: HOMEPAGE_DEFAULTS.restoreHeading,
            },
            {
              name: 'restoreText',
              label: '"Restore" text',
              type: 'textarea',
              defaultValue: HOMEPAGE_DEFAULTS.restoreText,
            },
            {
              name: 'restoreImage',
              label: '"Restore" photo (optional)',
              type: 'upload',
              relationTo: 'media',
            },
            {
              name: 'shopHeading',
              label: '"Shop" heading',
              type: 'text',
              defaultValue: HOMEPAGE_DEFAULTS.shopHeading,
            },
            {
              name: 'shopText',
              label: '"Shop" text',
              type: 'textarea',
              defaultValue: HOMEPAGE_DEFAULTS.shopText,
            },
            {
              name: 'shopImage',
              label: '"Shop" photo (optional)',
              type: 'upload',
              relationTo: 'media',
            },
          ],
        },
        {
          label: 'Process',
          fields: [
            {
              name: 'process',
              label: 'How it works',
              type: 'array',
              maxRows: 6,
              defaultValue: HOMEPAGE_DEFAULTS.process,
              fields: [
                { name: 'title', type: 'text', required: true },
                { name: 'text', type: 'textarea' },
              ],
            },
          ],
        },
        {
          label: 'Trade, about & closing',
          fields: [
            {
              name: 'tradeHeading',
              label: 'Trade heading',
              type: 'text',
              defaultValue: HOMEPAGE_DEFAULTS.tradeHeading,
            },
            {
              name: 'tradeText',
              label: 'Trade text',
              type: 'textarea',
              defaultValue: HOMEPAGE_DEFAULTS.tradeText,
            },
            {
              name: 'aboutHeading',
              label: 'About heading',
              type: 'text',
              defaultValue: HOMEPAGE_DEFAULTS.aboutHeading,
            },
            {
              name: 'aboutText',
              label: 'About text',
              type: 'textarea',
              defaultValue: HOMEPAGE_DEFAULTS.aboutText,
            },
            {
              name: 'aboutImage',
              label: 'About photo (you at work, your tools, your space)',
              type: 'upload',
              relationTo: 'media',
            },
            {
              name: 'finalHeading',
              label: 'Closing heading',
              type: 'text',
              defaultValue: HOMEPAGE_DEFAULTS.finalHeading,
            },
            {
              name: 'finalText',
              label: 'Closing text',
              type: 'text',
              defaultValue: HOMEPAGE_DEFAULTS.finalText,
            },
          ],
        },
      ],
    },
  ],
}
