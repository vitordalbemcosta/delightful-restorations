import type { Field } from 'payload'

/** Reusable "Search & sharing" fields. All optional: sensible defaults are generated. */
export function seoFields(): Field[] {
  return [
    {
      name: 'seo',
      label: false,
      type: 'group',
      admin: {
        description:
          'Optional. Leave blank and the website writes these for you from the title and description.',
      },
      fields: [
        {
          name: 'metaTitle',
          label: 'Title shown in Google',
          type: 'text',
          maxLength: 70,
          admin: {
            description: 'About 50–60 characters. The business name is added automatically.',
          },
        },
        {
          name: 'metaDescription',
          label: 'Description shown in Google',
          type: 'textarea',
          maxLength: 200,
          admin: { description: 'One or two natural sentences, about 150 characters.' },
        },
        {
          name: 'socialImage',
          label: 'Image for Facebook / Instagram link previews',
          type: 'upload',
          relationTo: 'media',
          admin: { description: 'Optional. The main photo is used if this is empty.' },
        },
      ],
    },
  ]
}
