import type { CollectionConfig } from 'payload'
import { httpUrl } from '../lib/validate'
import { isAdmin, publishedOrAdmin } from '../lib/access'
import { revalidateHooks } from '../lib/revalidate'

export const Achievements: CollectionConfig = {
  slug: 'achievements',
  admin: {
    useAsTitle: 'title',
    group: 'Content',
    defaultColumns: ['title', 'organiser', 'year', 'kind', 'showOnHome', '_status'],
  },
  defaultSort: '-year',
  versions: { drafts: true },
  access: {
    read: publishedOrAdmin,
    create: isAdmin,
    update: isAdmin,
    delete: isAdmin,
  },
  hooks: revalidateHooks,
  fields: [
    { name: 'title', type: 'text', required: true, admin: { placeholder: 'Winner — Smart India Hackathon' } },
    {
      type: 'row',
      fields: [
        { name: 'organiser', type: 'text' },
        { name: 'year', type: 'text', required: true, defaultValue: '2026' },
        {
          name: 'kind',
          type: 'select',
          required: true,
          defaultValue: 'hackathon',
          options: [
            { label: 'Hackathon', value: 'hackathon' },
            { label: 'Certification', value: 'certification' },
            { label: 'Award', value: 'award' },
            { label: 'Open source', value: 'open-source' },
            { label: 'Other', value: 'other' },
          ],
        },
      ],
    },
    { name: 'description', type: 'textarea', admin: { description: 'Optional — one or two lines.' } },
    { name: 'proofUrl', type: 'text', label: 'Proof / verify link', validate: httpUrl },
    {
      type: 'row',
      fields: [
        { name: 'showOnHome', type: 'checkbox', defaultValue: true, label: 'Highlight', admin: { description: 'Highlighted entries are listed by the terminal on the home page.' } },
        { name: 'order', type: 'number', defaultValue: 10 },
      ],
    },
  ],
}
