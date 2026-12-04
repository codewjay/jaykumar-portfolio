import type { GlobalConfig } from 'payload'
import { httpUrl } from '../lib/validate'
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
            { name: 'kicker', type: 'text', label: 'Role line', defaultValue: 'Full-stack developer — Jay Kumar', admin: { description: 'Shown in the hero’s bottom rail, at the top of the CV and by the terminal’s whoami.' } },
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
            { name: 'intro', type: 'textarea', admin: { description: 'Two lines under the home headline.' } },
          ],
        },
        {
          label: 'About',
          fields: [
            { name: 'portrait', type: 'upload', relationTo: 'media' },
            {
              name: 'facts',
              label: 'Quick facts',
              type: 'array',
              labels: { singular: 'Fact', plural: 'Quick facts' },
              maxRows: 6,
              admin: {
                description:
                  'The short facts beside your name at the top of /about, in this order. Add a link to make one clickable (https://…, mailto: or tel:). Leave the list empty to show the defaults.',
              },
              fields: [
                {
                  type: 'row',
                  fields: [
                    { name: 'label', type: 'text', required: true, admin: { placeholder: 'Currently at', width: '30%' } },
                    { name: 'value', type: 'text', required: true, admin: { placeholder: 'Phagwara, India · IST', width: '70%' } },
                  ],
                },
                {
                  name: 'href',
                  type: 'text',
                  label: 'Link (optional)',
                  validate: (v: unknown) =>
                    !v ||
                    (typeof v === 'string' && /^(https?:\/\/|mailto:|tel:)\S+$/i.test(v.trim())) ||
                    'Use a full link: https://…, mailto:you@example.com or tel:+91…',
                },
              ],
            },
            { name: 'aboutShort', type: 'textarea', admin: { description: 'Two or three lines. The CV summary, and the start of /about if the longer story is empty.' } },
            {
              name: 'aboutLong',
              type: 'textarea',
              admin: { description: 'Shown on /about. Blank lines make new paragraphs.' },
            },
            {
              name: 'skills',
              type: 'array',
              labels: { singular: 'Skill group', plural: 'Skill groups' },
              maxRows: 6,
              fields: [
                { name: 'group', type: 'text', required: true, admin: { placeholder: 'Frontend' } },
                { name: 'items', type: 'text', hasMany: true },
              ],
            },
            {
              name: 'education',
              type: 'array',
              labels: { singular: 'Degree', plural: 'Education' },
              admin: { description: 'Shown on /about and the CV.' },
              fields: [
                {
                  type: 'row',
                  fields: [
                    { name: 'degree', type: 'text', required: true, admin: { placeholder: 'B.Tech, Computer Science and Engineering' } },
                    { name: 'school', type: 'text', required: true, admin: { placeholder: 'Lovely Professional University' } },
                  ],
                },
                {
                  type: 'row',
                  fields: [
                    { name: 'years', type: 'text', admin: { placeholder: '2024 – 2028 (expected)' } },
                    { name: 'location', type: 'text', admin: { placeholder: 'Phagwara, Punjab' } },
                  ],
                },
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
                description: 'Real numbers only, each with where it comes from. The first one is the proof line on the home page; all of them are listed on /services.',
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
                    { name: 'sourceUrl', type: 'text', label: 'Source link (optional)', validate: httpUrl },
                  ],
                },
              ],
            },
            {
              name: 'process',
              type: 'array',
              labels: { singular: 'Step', plural: 'How a build runs' },
              maxRows: 6,
              admin: { description: 'The steps you follow on a build, in order. Shown on /services, each service page and /about.' },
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
                { name: 'link', type: 'text', label: 'Link (optional)', validate: httpUrl },
              ],
            },
          ],
        },
      ],
    },
  ],
}
