import type { CollectionConfig } from 'payload'
import { isAdmin } from '../lib/access'

/**
 * Inbox for the contact brief and the terminal's `contact` command.
 * Visitors never write to this collection directly: the site's server action
 * validates the message and saves it, so only you can read or change them.
 */
export const Messages: CollectionConfig = {
  slug: 'messages',
  admin: {
    useAsTitle: 'message',
    group: 'Inbox',
    defaultColumns: ['message', 'topic', 'name', 'replyTo', 'source', 'read', 'createdAt'],
  },
  defaultSort: '-createdAt',
  access: { read: isAdmin, create: isAdmin, update: isAdmin, delete: isAdmin },
  fields: [
    { name: 'message', type: 'textarea', required: true, maxLength: 4000, label: 'Goal / message' },
    {
      type: 'row',
      fields: [
        {
          name: 'topic',
          type: 'select',
          options: [
            { label: 'A role or internship', value: 'role' },
            { label: 'A freelance build', value: 'freelance' },
            { label: 'Something else', value: 'other' },
          ],
        },
        { name: 'name', type: 'text', maxLength: 120 },
        { name: 'replyTo', type: 'text', maxLength: 160, label: 'Reply to (email or phone)' },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'timeline', type: 'text', maxLength: 160 },
        { name: 'stack', type: 'text', maxLength: 160 },
        { name: 'link', type: 'text', maxLength: 500, label: 'Link to what exists' },
      ],
    },
    { name: 'email', type: 'email', admin: { description: 'Filled automatically when the reply address is an email.' } },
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
