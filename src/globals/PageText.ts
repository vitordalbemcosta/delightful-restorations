import type { GlobalConfig } from 'payload'
import { anyone, isLoggedIn } from '../access'
import { revalidateEverything } from '../hooks/revalidate'

export const PAGE_TEXT_DEFAULTS = {
  restorationHeading: 'Furniture restoration & refinishing in Saint Paul.',
  restorationIntro:
    'Some furniture is worth more than it looks. If you have a solid piece with a tired finish, wobbly joints or dated hardware, it may only need the right attention to feel at home again.',
  restorationNote:
    'Every piece is different, so every estimate starts with photos. Not every piece is a good candidate, and I’ll tell you honestly if yours isn’t.',
  tradeHeading: 'Furniture restoration for the Twin Cities trade.',
  tradeIntro:
    'For interior designers, antique and vintage shops, resellers, estate sale companies and property stylists who come across pieces that deserve better.',
  tradeBody:
    'If you regularly find furniture with good bones and a rough finish, I’d like to hear from you. Tell me what you’re working with, how many pieces you usually have and what kind of turnaround you need, and we can figure out whether it’s a fit.',
  tradeAudiences: [
    { label: 'Interior designers' },
    { label: 'Antique & vintage shops' },
    { label: 'Resellers & dealers' },
    { label: 'Estate sale companies' },
    { label: 'Property stylists & stagers' },
    { label: 'Local businesses' },
  ],
  aboutHeading: 'About the studio',
  aboutIntro:
    'An independent furniture restoration studio in Saint Paul, Minnesota, giving well-made pieces another chapter.',
  contactHeading: 'Say hello.',
  contactIntro: 'Questions about a piece, a project or anything else — send a note.',
  quoteHeading: 'Request a quote.',
  quoteIntro:
    'Tell me about your piece and add a few photos. The more I can see, the better the estimate. There’s no obligation.',
}

export const PageText: GlobalConfig = {
  slug: 'page-text',
  label: 'Page text',
  admin: {
    group: 'Website',
    description: 'Headings and text for the Restoration, Trade, About, Contact and Quote pages.',
  },
  access: { read: anyone, update: isLoggedIn },
  hooks: { afterChange: [revalidateEverything] },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Restoration',
          fields: [
            {
              name: 'restorationHeading',
              label: 'Heading',
              type: 'text',
              defaultValue: PAGE_TEXT_DEFAULTS.restorationHeading,
            },
            {
              name: 'restorationIntro',
              label: 'Intro',
              type: 'textarea',
              defaultValue: PAGE_TEXT_DEFAULTS.restorationIntro,
            },
            {
              name: 'restorationNote',
              label: 'Note about estimates',
              type: 'textarea',
              defaultValue: PAGE_TEXT_DEFAULTS.restorationNote,
            },
            { name: 'restorationImage', label: 'Photo', type: 'upload', relationTo: 'media' },
          ],
        },
        {
          label: 'Trade',
          fields: [
            {
              name: 'tradeHeading',
              label: 'Heading',
              type: 'text',
              defaultValue: PAGE_TEXT_DEFAULTS.tradeHeading,
            },
            {
              name: 'tradeIntro',
              label: 'Intro',
              type: 'textarea',
              defaultValue: PAGE_TEXT_DEFAULTS.tradeIntro,
            },
            {
              name: 'tradeBody',
              label: 'How it could work',
              type: 'textarea',
              defaultValue: PAGE_TEXT_DEFAULTS.tradeBody,
            },
            {
              name: 'tradeAudiences',
              label: 'Who you work with',
              type: 'array',
              defaultValue: PAGE_TEXT_DEFAULTS.tradeAudiences,
              fields: [{ name: 'label', type: 'text', required: true }],
            },
          ],
        },
        {
          label: 'About',
          fields: [
            {
              name: 'aboutHeading',
              label: 'Heading',
              type: 'text',
              defaultValue: PAGE_TEXT_DEFAULTS.aboutHeading,
            },
            {
              name: 'aboutIntro',
              label: 'Intro',
              type: 'textarea',
              defaultValue: PAGE_TEXT_DEFAULTS.aboutIntro,
            },
            {
              name: 'aboutBody',
              label: 'Your story',
              type: 'richText',
              admin: {
                description:
                  'In your own words: how you started, what you love about old furniture, how you work.',
              },
            },
            {
              name: 'aboutImage',
              label: 'Photo of you or your workspace',
              type: 'upload',
              relationTo: 'media',
            },
          ],
        },
        {
          label: 'Contact & quote',
          fields: [
            {
              name: 'contactHeading',
              label: 'Contact heading',
              type: 'text',
              defaultValue: PAGE_TEXT_DEFAULTS.contactHeading,
            },
            {
              name: 'contactIntro',
              label: 'Contact intro',
              type: 'textarea',
              defaultValue: PAGE_TEXT_DEFAULTS.contactIntro,
            },
            {
              name: 'quoteHeading',
              label: 'Quote heading',
              type: 'text',
              defaultValue: PAGE_TEXT_DEFAULTS.quoteHeading,
            },
            {
              name: 'quoteIntro',
              label: 'Quote intro',
              type: 'textarea',
              defaultValue: PAGE_TEXT_DEFAULTS.quoteIntro,
            },
          ],
        },
        {
          label: 'Privacy',
          fields: [
            {
              name: 'privacyBody',
              label: 'Privacy note',
              type: 'richText',
              admin: { description: 'Leave empty to use the built-in plain-English privacy note.' },
            },
          ],
        },
      ],
    },
  ],
}
