import type { CollectionConfig } from 'payload'
import { isAdmin } from '../lib/access'

/**
 * Inbox for the contact form and the terminal's `contact` command.
 * Visitors never write to this collection directly: the site's server action
 * validates the message and saves it, so only you can read or change them.
 */
export const Messages: CollectionConfig = {
  slug: 'messages',
  admin: {
    useAsTitle: 'message',
    group: 'Inbox',
    defaultColumns: ['message', 'name', 'email', 'source', 'read', 'createdAt'],
  },
  defaultSort: '-createdAt',
  access: { read: isAdmin, create: isAdmin, update: isAdmin, delete: isAdmin },
  fields: [
    { name: 'message', type: 'textarea', required: true, maxLength: 4000 },
    {
      type: 'row',
      fields: [
        { name: 'name', type: 'text', maxLength: 120 },
        { name: 'email', type: 'email' },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'source',
          type: 'select',
          defaultValue: 'contact',
          options: [
            { label: 'Contact form', value: 'contact' },
            { label: 'Terminal', value: 'terminal' },
          ],
        },
        { name: 'read', type: 'checkbox', defaultValue: false },
      ],
    },
  ],
}
