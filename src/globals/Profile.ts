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
        {
          label: 'Proof & process',
          fields: [
            {
              name: 'proof',
              type: 'array',
              labels: { singular: 'Proof point', plural: 'Proof points' },
              admin: {
                description: 'Real numbers only, each with where it comes from. Shown on the home page and in the moving band.',
              },
              fields: [
                {
                  type: 'row',
                  fields: [
                    { name: 'value', type: 'text', required: true, admin: { placeholder: '15+', width: '25%' } },
                    { name: 'label', type: 'text', required: true, admin: { placeholder: 'internal tools shipped in 8 weeks', width: '75%' } },
                  ],
                },
                {
                  type: 'row',
                  fields: [
                    { name: 'source', type: 'text', admin: { placeholder: 'Where it comes from — e.g. Engineering · Acme' } },
                    { name: 'sourceUrl', type: 'text', label: 'Source link (optional)' },
                  ],
                },
              ],
            },
            {
              name: 'process',
              type: 'array',
              labels: { singular: 'Step', plural: 'How a build runs' },
              maxRows: 6,
              admin: { description: 'The steps you follow on a build, in order. Shown on /expertise and /about.' },
              fields: [
                { name: 'title', type: 'text', required: true, admin: { placeholder: 'Scope the problem' } },
                { name: 'text', type: 'textarea', required: true },
              ],
            },
            {
              name: 'tools',
              type: 'array',
              labels: { singular: 'Tool', plural: 'Tools I ship with' },
              admin: { description: 'Each tool tied to something running. Shown on /about.' },
              fields: [
                {
                  type: 'row',
                  fields: [
                    { name: 'name', type: 'text', required: true, admin: { placeholder: 'Postgres' } },
                    { name: 'usedFor', type: 'text', required: true, admin: { placeholder: 'What it runs, and where' } },
                  ],
                },
                { name: 'link', type: 'text', label: 'Link (optional)' },
              ],
            },
          ],
        },
      ],
    },
  ],
}
