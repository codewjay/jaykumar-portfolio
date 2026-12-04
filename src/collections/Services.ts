import type { CollectionConfig } from 'payload'
import { isAdmin } from '../lib/access'
import { revalidateHooks } from '../lib/revalidate'

/** Services: what Jay builds for clients and teams. Each one has its own page at /services/<slug>. */
export const Services: CollectionConfig = {
  slug: 'services',
  labels: { singular: 'Service', plural: 'Services' },
  admin: {
    useAsTitle: 'name',
    group: 'Content',
    defaultColumns: ['name', 'headline', 'order'],
    description: 'Listed on the home page and /services; each one gets its own page at /services/<slug>.',
    preview: (doc) => (typeof doc?.slug === 'string' ? `${process.env.NEXT_PUBLIC_SITE_URL || ''}/services/${doc.slug}` : null),
  },
  defaultSort: 'order',
  access: { read: () => true, create: isAdmin, update: isAdmin, delete: isAdmin },
  hooks: revalidateHooks,
  fields: [
    {
      type: 'row',
      fields: [
        { name: 'name', type: 'text', required: true, admin: { placeholder: 'Full-stack web apps' } },
        {
          name: 'slug',
          type: 'text',
          required: true,
          unique: true,
          index: true,
          admin: { description: 'The page address: /services/<slug>. Changing it breaks old links.' },
          validate: (v: unknown) => (typeof v === 'string' && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(v)) || 'Lowercase letters, numbers and dashes only.',
        },
      ],
    },
    {
      name: 'headline',
      type: 'text',
      required: true,
      admin: { placeholder: 'From idea to a live app people log into', description: 'The promise, in one line. Shown on the cards and at the top of the page.' },
    },
    {
      name: 'summary',
      type: 'textarea',
      required: true,
      admin: { description: 'Two or three lines: what you build and the outcome it serves. Also used as the page’s search description.' },
    },
    {
      name: 'points',
      type: 'array',
      label: 'What you get',
      labels: { singular: 'Item', plural: 'What you get' },
      admin: { description: 'Concrete things a client gets. The first three show on the cards.' },
      fields: [{ name: 'text', type: 'text', required: true }],
    },
    {
      name: 'fit',
      type: 'array',
      label: 'Good fit if',
      labels: { singular: 'Reason', plural: 'Good fit if' },
      admin: { description: 'Who this is for, e.g. "Your team runs on spreadsheets and needs a proper tool".' },
      fields: [{ name: 'text', type: 'text', required: true }],
    },
    { name: 'tools', type: 'text', hasMany: true, label: 'Stack', admin: { description: 'Tools you actually use for this.' } },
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
