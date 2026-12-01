import type { CollectionConfig } from 'payload'
import { isAdmin } from '../lib/access'
import { revalidateHooks } from '../lib/revalidate'

export const Experience: CollectionConfig = {
  slug: 'experience',
  labels: { singular: 'Experience', plural: 'Experience' },
  admin: { useAsTitle: 'role', group: 'Content', defaultColumns: ['role', 'company', 'start', 'end'] },
  defaultSort: 'order',
  access: { read: () => true, create: isAdmin, update: isAdmin, delete: isAdmin },
  hooks: revalidateHooks,
  fields: [
    {
      type: 'row',
      fields: [
        { name: 'role', type: 'text', required: true },
        { name: 'company', type: 'text', required: true },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'start', type: 'text', required: true, admin: { placeholder: 'Jun 2025' } },
        { name: 'end', type: 'text', admin: { placeholder: 'Leave empty if current' } },
        { name: 'location', type: 'text', admin: { placeholder: 'Delhi / Remote' } },
      ],
    },
    {
      name: 'points',
      type: 'array',
      labels: { singular: 'Point', plural: 'Points' },
      fields: [{ name: 'text', type: 'text', required: true }],
    },
    { name: 'order', type: 'number', defaultValue: 10, admin: { description: 'Lower numbers come first (newest first).' } },
  ],
}
