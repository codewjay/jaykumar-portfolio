import type { CollectionConfig } from 'payload'
import { isAdmin } from '../lib/access'
import { revalidateHooks } from '../lib/revalidate'

/** "Questions, answered" — shown on the home and contact pages. */
export const Faqs: CollectionConfig = {
  slug: 'faqs',
  labels: { singular: 'Question', plural: 'FAQ' },
  admin: { useAsTitle: 'question', group: 'Content', defaultColumns: ['question', 'audience', 'order'] },
  defaultSort: 'order',
  access: { read: () => true, create: isAdmin, update: isAdmin, delete: isAdmin },
  hooks: revalidateHooks,
  fields: [
    { name: 'question', type: 'text', required: true },
    { name: 'answer', type: 'textarea', required: true, admin: { description: 'Blank lines make new paragraphs.' } },
    {
      type: 'row',
      fields: [
        {
          name: 'audience',
          type: 'select',
          defaultValue: 'everyone',
          options: [
            { label: 'Everyone', value: 'everyone' },
            { label: 'Hiring', value: 'hiring' },
            { label: 'Clients', value: 'clients' },
          ],
        },
        { name: 'order', type: 'number', defaultValue: 10 },
      ],
    },
  ],
}
