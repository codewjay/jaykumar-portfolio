import type { Access } from 'payload'

/** Logged-in admins only. */
export const isAdmin: Access = ({ req }) => Boolean(req.user)

/** Anyone can read published docs; admins can read drafts too. */
export const publishedOrAdmin: Access = ({ req }) => {
  if (req.user) return true
  return { _status: { equals: 'published' } }
}
