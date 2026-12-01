import type { GlobalConfig } from 'payload'
import { isAdmin } from '../lib/access'
import { revalidateSite } from '../lib/revalidate'

export const Profile: GlobalConfig = {
  slug: 'profile',
  label: 'Hero & about',
  admin: { group: 'Content' },
  access: { read: () => true, update: isAdmin },
  hooks: { afterChange: [({ doc }) => { revalidateSite(); return doc }] },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Hero',
          fields: [
            { name: 'kicker', type: 'text', defaultValue: 'Full-stack developer — Jay Kumar' },
            {
              type: 'row',
              fields: [
                { name: 'headline', type: 'text', defaultValue: 'I build the whole thing — database to' },
                {
                  name: 'headlineAccent',
                  type: 'text',
                  defaultValue: 'pixel.',
                  admin: { description: 'Last word, shown in italic accent colour.' },
                },
              ],
            },
            { name: 'intro', type: 'textarea' },
          ],
        },
        {
          label: 'About',
          fields: [
            { name: 'portrait', type: 'upload', relationTo: 'media' },
            { name: 'aboutShort', type: 'textarea', admin: { description: 'Shown on the home page.' } },
            {
              name: 'aboutLong',
              type: 'textarea',
              admin: { description: 'Shown on /about. Blank lines make new paragraphs.' },
            },
            {
              name: 'skills',
              type: 'array',
              labels: { singular: 'Skill group', plural: 'Skill groups' },
              maxRows: 4,
              fields: [
                { name: 'group', type: 'text', required: true, admin: { placeholder: 'Frontend' } },
                { name: 'items', type: 'text', hasMany: true },
              ],
            },
          ],
        },
      ],
    },
  ],
}
