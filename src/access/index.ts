import type { Access, FieldAccess } from 'payload'

/** Anyone logged in to the admin. Every admin user is a site administrator. */
export const isLoggedIn: Access = ({ req }) => Boolean(req.user)
export const isLoggedInField: FieldAccess = ({ req }) => Boolean(req.user)

export const nobody: Access = () => false
export const anyone: Access = () => true

/** Public visitors see only published documents; logged-in admins see drafts too. */
export const publishedOrLoggedIn: Access = ({ req }) => {
  if (req.user) return true
  return { _status: { equals: 'published' } }
}
