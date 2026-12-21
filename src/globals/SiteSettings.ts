import type { GlobalConfig } from 'payload'
import { anyone, isLoggedIn } from '../access'
import { BRAND_NAME, DEFAULTS } from '../config/defaults'
import { optionalUrl } from '../fields/validators'
import { revalidateEverything } from '../hooks/revalidate'

export const DAYS = [
  { label: 'Monday', value: 'Monday' },
  { label: 'Tuesday', value: 'Tuesday' },
  { label: 'Wednesday', value: 'Wednesday' },
  { label: 'Thursday', value: 'Thursday' },
  { label: 'Friday', value: 'Friday' },
  { label: 'Saturday', value: 'Saturday' },
  { label: 'Sunday', value: 'Sunday' },
] as const

const time = (value: unknown) =>
  !value || (typeof value === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(value))
    ? true
    : 'Use 24-hour time like 09:00 or 17:30'

export const SiteSettings: GlobalConfig = {
  slug: 'site-settings',
  label: 'Business info',
  admin: {
    group: 'Settings',
    description:
      'Your business name, contact details and links. Changes appear across the whole website.',
  },
  access: { read: anyone, update: isLoggedIn },
  hooks: { afterChange: [revalidateEverything] },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Business',
          fields: [
            {
              name: 'businessName',
              label: 'Business name',
              type: 'text',
              required: true,
              defaultValue: BRAND_NAME,
              admin: {
                description: 'Shown in the header, footer, page titles and Google results.',
              },
            },
            {
              name: 'tagline',
              label: 'Tagline',
              type: 'text',
              defaultValue: 'Furniture restoration & restored vintage pieces',
            },
            {
              name: 'logo',
              label: 'Logo (optional)',
              type: 'upload',
              relationTo: 'media',
              admin: {
                description:
                  'Leave empty to show the business name in type. A wide logo on a transparent background works best.',
              },
            },
            {
              name: 'siteUrl',
              label: 'Website address',
              type: 'text',
              validate: optionalUrl,
              admin: {
                description:
                  'Your final domain, e.g. https://www.yourstudio.com — used for Google and the QR code.',
              },
            },
            {
              name: 'footerCopy',
              label: 'Short line in the footer',
              type: 'textarea',
              defaultValue:
                'Restoring, refinishing and rehoming well-made furniture in Saint Paul, Minnesota.',
            },
            {
              name: 'ownerName',
              label: 'Your name (optional)',
              type: 'text',
              defaultValue: DEFAULTS.ownerName,
              admin: { description: 'Shown on the About page only if filled in.' },
            },
          ],
        },
        {
          label: 'Contact',
          fields: [
            { name: 'email', label: 'Public email', type: 'email' },
            {
              name: 'phone',
              label: 'Public phone',
              type: 'text',
              defaultValue: DEFAULTS.phone,
              admin: { description: 'Leave empty to hide. e.g. (651) 555-0123' },
            },
            {
              name: 'textingWelcome',
              label: 'Customers may text this number',
              type: 'checkbox',
              defaultValue: false,
            },
            {
              name: 'responseTime',
              label: 'How quickly you usually reply (optional)',
              type: 'text',
              admin: { description: 'e.g. "within two business days". Only shown if filled in.' },
            },
            {
              name: 'hoursNote',
              label: 'Hours note',
              type: 'text',
              defaultValue: 'By appointment',
              admin: { description: 'Short text like "By appointment" shown on the contact page.' },
            },
            {
              name: 'hours',
              label: 'Regular opening hours (optional)',
              type: 'array',
              admin: {
                description:
                  'Only add these if you keep regular hours. Leave empty for "by appointment".',
              },
              fields: [
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'day',
                      type: 'select',
                      options: [...DAYS],
                      required: true,
                      admin: { width: '40%' },
                    },
                    {
                      name: 'opens',
                      type: 'text',
                      validate: time,
                      required: true,
                      admin: { width: '30%', placeholder: '09:00' },
                    },
                    {
                      name: 'closes',
                      type: 'text',
                      validate: time,
                      required: true,
                      admin: { width: '30%', placeholder: '17:00' },
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          label: 'Location & service area',
          fields: [
            {
              type: 'row',
              fields: [
                {
                  name: 'city',
                  label: 'City',
                  type: 'text',
                  defaultValue: 'Saint Paul',
                  required: true,
                  admin: { width: '50%' },
                },
                {
                  name: 'state',
                  label: 'State',
                  type: 'text',
                  defaultValue: 'MN',
                  required: true,
                  admin: { width: '50%' },
                },
              ],
            },
            {
              name: 'regionName',
              label: 'Region name',
              type: 'text',
              defaultValue: 'the Twin Cities',
            },
            {
              name: 'serviceAreas',
              label: 'Areas you serve',
              type: 'array',
              admin: {
                description:
                  'Places you genuinely work in. Keep it honest and short — a handful is plenty.',
              },
              fields: [{ name: 'name', label: 'Place', type: 'text', required: true }],
            },
            {
              name: 'pickupDeliveryInfo',
              label: 'Pickup & delivery (default text)',
              type: 'textarea',
              defaultValue: 'Pickup in Saint Paul. Local delivery may be possible — just ask.',
            },
            {
              name: 'showAddress',
              label: 'Show my street address publicly',
              type: 'checkbox',
              defaultValue: false,
              admin: {
                description:
                  'Leave OFF if you work from home or customers do not visit. Only the city and state are shown when off.',
              },
            },
            {
              name: 'address',
              label: 'Street address',
              type: 'group',
              admin: { condition: (data) => Boolean(data?.showAddress) },
              fields: [
                { name: 'street', type: 'text' },
                { name: 'postalCode', label: 'ZIP code', type: 'text' },
              ],
            },
          ],
        },
        {
          label: 'Social & links',
          fields: [
            {
              name: 'instagramUrl',
              label: 'Instagram profile link',
              type: 'text',
              validate: optionalUrl,
            },
            {
              name: 'facebookUrl',
              label: 'Facebook page link',
              type: 'text',
              validate: optionalUrl,
            },
            {
              name: 'marketplaceProfileUrl',
              label: 'Facebook Marketplace profile link',
              type: 'text',
              validate: optionalUrl,
            },
            {
              name: 'googleBusinessUrl',
              label: 'Google Business Profile link',
              type: 'text',
              validate: optionalUrl,
              admin: { description: 'Your Google Maps / review link, once your profile exists.' },
            },
          ],
        },
      ],
    },
  ],
}
