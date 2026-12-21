import type { CollectionConfig } from 'payload'
import { isLoggedIn } from '../access'

export const Users: CollectionConfig = {
  slug: 'users',
  labels: { singular: 'Admin user', plural: 'Admin users' },
  admin: {
    useAsTitle: 'email',
    group: 'Settings',
    description: 'People who can log in and edit the website.',
    defaultColumns: ['name', 'email'],
  },
  auth: {
    tokenExpiration: 60 * 60 * 24 * 14, // stay signed in for two weeks
    maxLoginAttempts: 8,
    lockTime: 15 * 60 * 1000,
    cookies: { sameSite: 'Lax', secure: process.env.NODE_ENV === 'production' },
  },
  access: {
    read: isLoggedIn,
    create: isLoggedIn,
    update: isLoggedIn,
    delete: isLoggedIn,
  },
  fields: [{ name: 'name', label: 'Your name', type: 'text' }],
}
