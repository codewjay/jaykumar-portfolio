import type { CollectionConfig } from 'payload'
import { isAdmin } from '../lib/access'
import { revalidateHooks } from '../lib/revalidate'

/** "What I build": the kinds of work Jay takes on, each tied to the projects that prove it. */
export const Services: CollectionConfig = {
  slug: 'services',
  labels: { singular: 'Expertise area', plural: 'Expertise' },
  admin: {
    useAsTitle: 'name',
    group: 'Content',
    defaultColumns: ['name', 'headline', 'order'],
    description: 'Shown as "What I build" on the home page and in full on /expertise.',
  },
  defaultSort: 'order',
  access: { read: () => true, create: isAdmin, update: isAdmin, delete: isAdmin },
  hooks: revalidateHooks,
  fields: [
    {
      type: 'row',
      fields: [
        { name: 'name', type: 'text', required: true, admin: { placeholder: 'Full-stack products' } },
        {
          name: 'slug',
          type: 'text',
          required: true,
          unique: true,
          index: true,
          admin: { description: 'Used in links, e.g. /expertise#full-stack-products' },
          validate: (v: unknown) => (typeof v === 'string' && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(v)) || 'Lowercase letters, numbers and dashes only.',
        },
      ],
    },
    { name: 'headline', type: 'text', required: true, admin: { placeholder: 'From idea to a live URL people use' } },
    { name: 'summary', type: 'textarea', required: true, admin: { description: 'Two or three lines: what you build and the outcome it serves.' } },
    {
      name: 'points',
      type: 'array',
      labels: { singular: 'What it includes', plural: 'What it includes' },
      admin: { description: 'Concrete things you deliver in this area (shown on /expertise).' },
      fields: [{ name: 'text', type: 'text', required: true }],
    },
    { name: 'tools', type: 'text', hasMany: true, admin: { description: 'Tools you actually use for this.' } },
    {
      name: 'projects',
      type: 'relationship',
      relationTo: 'projects',
      hasMany: true,
      admin: { description: 'Projects that prove this. Only published ones show on the site.' },
    },
    { name: 'order', type: 'number', defaultValue: 10, admin: { description: 'Lower numbers come first.' } },
  ],
}
