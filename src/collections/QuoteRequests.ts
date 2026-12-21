import type { CollectionConfig } from 'payload'
import { isLoggedIn, nobody } from '../access'
import { FURNITURE_TYPES } from '../config/furniture'
import { notifyOwner } from '../hooks/notifyOwner'

export const INQUIRY_TYPES = [
  { label: 'Restoration quote', value: 'quote' },
  { label: 'Trade / business', value: 'trade' },
  { label: 'Interested in a piece', value: 'piece' },
  { label: 'General message', value: 'contact' },
] as const

export const CONTACT_METHODS = [
  { label: 'Email', value: 'email' },
  { label: 'Phone call', value: 'phone' },
  { label: 'Text message', value: 'text' },
] as const

export const REFERRAL_SOURCES = [
  { label: 'Facebook Marketplace', value: 'marketplace' },
  { label: 'Instagram', value: 'instagram' },
  { label: 'Facebook', value: 'facebook' },
  { label: 'Google search or Maps', value: 'google' },
  { label: 'A shop or designer', value: 'trade-referral' },
  { label: 'Friend or family', value: 'word-of-mouth' },
  { label: 'Business card or QR code', value: 'qr' },
  { label: 'Other', value: 'other' },
] as const

export const PICKUP_OPTIONS = [
  { label: 'I can drop it off', value: 'dropoff' },
  { label: 'I would need pickup', value: 'pickup' },
  { label: 'Not sure yet', value: 'unsure' },
] as const

export const QuoteRequests: CollectionConfig = {
  slug: 'quote-requests',
  labels: { singular: 'Quote request / message', plural: 'Quote requests & messages' },
  admin: {
    group: 'Inbox',
    useAsTitle: 'name',
    defaultColumns: ['name', 'inquiryType', 'status', 'furnitureType', 'createdAt'],
    description: 'Everything people send through the website forms. Newest first.',
    listSearchableFields: ['name', 'email', 'message'],
  },
  defaultSort: '-createdAt',
  access: {
    read: isLoggedIn,
    create: nobody, // only the website form (server side) can create these
    update: isLoggedIn,
    delete: isLoggedIn,
  },
  hooks: { afterChange: [notifyOwner] },
  fields: [
    {
      name: 'status',
      label: 'Where is this at?',
      type: 'select',
      defaultValue: 'new',
      options: [
        { label: 'New', value: 'new' },
        { label: 'Replied', value: 'replied' },
        { label: 'Estimate sent', value: 'estimate-sent' },
        { label: 'Booked', value: 'booked' },
        { label: 'Closed', value: 'closed' },
      ],
      admin: { position: 'sidebar' },
    },
    {
      name: 'internalNotes',
      label: 'Your private notes',
      type: 'textarea',
      admin: { position: 'sidebar', description: 'Only you can see this.' },
    },
    {
      name: 'inquiryType',
      label: 'Type',
      type: 'select',
      defaultValue: 'quote',
      options: [...INQUIRY_TYPES],
      admin: { readOnly: true },
    },
    {
      type: 'row',
      fields: [
        { name: 'name', label: 'Name', type: 'text', required: true, admin: { width: '50%' } },
        {
          name: 'businessName',
          label: 'Business (trade inquiries)',
          type: 'text',
          admin: { width: '50%' },
        },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'email', label: 'Email', type: 'email', required: true, admin: { width: '50%' } },
        { name: 'phone', label: 'Phone', type: 'text', admin: { width: '50%' } },
      ],
    },
    {
      name: 'preferredContact',
      label: 'Prefers to be contacted by',
      type: 'select',
      options: [...CONTACT_METHODS],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'furnitureType',
          label: 'Furniture',
          type: 'select',
          options: [...FURNITURE_TYPES],
          admin: { width: '50%' },
        },
        {
          name: 'serviceRequested',
          label: 'Service asked about',
          type: 'text',
          admin: { width: '50%' },
        },
      ],
    },
    { name: 'workWanted', label: 'What they would like done', type: 'textarea' },
    { name: 'dimensions', label: 'Approximate size', type: 'text' },
    { name: 'message', label: 'Message', type: 'textarea' },
    {
      type: 'row',
      fields: [
        {
          name: 'pickupDelivery',
          label: 'Pickup / delivery',
          type: 'select',
          options: [...PICKUP_OPTIONS],
          admin: { width: '33%' },
        },
        { name: 'budget', label: 'Budget (optional)', type: 'text', admin: { width: '33%' } },
        {
          name: 'referralSource',
          label: 'How they heard about you',
          type: 'select',
          options: [...REFERRAL_SOURCES],
          admin: { width: '33%' },
        },
      ],
    },
    {
      name: 'photos',
      label: 'Their photos',
      type: 'upload',
      relationTo: 'quote-photos',
      hasMany: true,
    },
    {
      name: 'piece',
      label: 'Piece they asked about',
      type: 'relationship',
      relationTo: 'pieces',
    },
    {
      name: 'ipHash',
      type: 'text',
      index: true,
      admin: { hidden: true },
      access: { read: () => false, update: () => false },
    },
  ],
}
