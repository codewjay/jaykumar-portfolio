import type { CollectionConfig } from 'payload'
import { httpUrl } from '../lib/validate'
import { isAdmin, publishedOrAdmin } from '../lib/access'
import { revalidateHooks } from '../lib/revalidate'

export const Projects: CollectionConfig = {
  slug: 'projects',
  admin: {
    useAsTitle: 'title',
    group: 'Content',
    defaultColumns: ['title', 'status', 'type', 'year', 'featured', '_status'],
    description: 'Everything on /work and each case study. Save draft to work privately; publish to put it live.',
    // "Preview" opens the live case study once the project is published.
    preview: (doc) =>
      doc?._status === 'published' && typeof doc.slug === 'string' ? `${process.env.NEXT_PUBLIC_SITE_URL || ''}/work/${doc.slug}` : null,
  },
  defaultSort: 'order',
  versions: { drafts: true },
  access: {
    read: publishedOrAdmin,
    create: isAdmin,
    update: isAdmin,
    delete: isAdmin,
  },
  hooks: revalidateHooks,
  fields: [
    {
      type: 'row',
      fields: [
        { name: 'title', type: 'text', required: true },
        {
          name: 'slug',
          type: 'text',
          required: true,
          unique: true,
          index: true,
          admin: { description: 'Used in the URL: /work/<slug>. Lowercase, dashes only.' },
          validate: (val: unknown) =>
            typeof val === 'string' && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(val)
              ? true
              : 'Use lowercase letters, numbers and dashes, e.g. my-project',
        },
      ],
    },
    {
      name: 'oneLiner',
      type: 'text',
      required: true,
      admin: { description: 'What it does and for whom — one line. Shown on the project rows, the case study and the CV.' },
    },
    {
      type: 'row',
      fields: [
        {
          name: 'status',
          type: 'select',
          required: true,
          defaultValue: 'live',
          // Own enum name: the default would clash with the drafts `_status` enum.
          enumName: 'enum_projects_project_status',
          options: [
            { label: 'Live', value: 'live' },
            { label: 'Beta', value: 'beta' },
            { label: 'In progress', value: 'wip' },
            { label: 'Archived', value: 'archived' },
          ],
        },
        {
          name: 'type',
          type: 'select',
          required: true,
          defaultValue: 'personal',
          options: [
            { label: 'Personal product', value: 'personal' },
            { label: 'Client work', value: 'client' },
            { label: 'Hackathon', value: 'hackathon' },
            { label: 'Open source', value: 'open-source' },
            { label: 'Work / internship', value: 'work' },
          ],
        },
        { name: 'year', type: 'text', required: true, defaultValue: '2026' },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'featured',
          type: 'checkbox',
          defaultValue: true,
          admin: { description: 'Featured projects lead the home page (first 3 by order) and the CV.' },
        },
        {
          name: 'order',
          type: 'number',
          defaultValue: 10,
          admin: { description: 'Lower numbers come first.' },
        },
      ],
    },
    {
      name: 'stack',
      type: 'text',
      hasMany: true,
      admin: { description: 'Type a technology and press Enter, e.g. Next.js, Postgres.' },
    },
    {
      type: 'row',
      fields: [
        { name: 'liveUrl', type: 'text', label: 'Live URL', validate: httpUrl },
        { name: 'repoUrl', type: 'text', label: 'GitHub URL', validate: httpUrl },
      ],
    },
    { name: 'cover', type: 'upload', relationTo: 'media', admin: { description: 'Screenshot, 16:9, at least 1600px wide. Used in the row preview, the work grid and the top of the case study. Until you add one, a typographic placeholder is shown.' } },
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Case study',
          fields: [
            {
              type: 'row',
              fields: [
                { name: 'role', type: 'text', defaultValue: 'Solo — design, build, deploy' },
                { name: 'timeline', type: 'text', admin: { placeholder: 'e.g. 6 weeks' } },
              ],
            },
            {
              name: 'problem',
              type: 'textarea',
              admin: { description: 'What was broken or missing. Blank lines make new paragraphs.' },
            },
            {
              name: 'architecture',
              type: 'array',
              labels: { singular: 'Layer', plural: 'Architecture' },
              admin: { description: 'Boxes in the architecture diagram, left to right.' },
              fields: [
                {
                  type: 'row',
                  fields: [
                    { name: 'layer', type: 'text', required: true, admin: { placeholder: 'CLIENT / API / DATA' } },
                    { name: 'name', type: 'text', required: true, admin: { placeholder: 'Next.js app' } },
                    { name: 'note', type: 'text', admin: { placeholder: 'web + mobile' } },
                  ],
                },
              ],
            },
            { name: 'architectureNote', type: 'text', admin: { description: 'One line on why it is built this way.' } },
            { name: 'hardPart', type: 'textarea', label: 'The hard part' },
            { name: 'code', type: 'code', admin: { language: 'typescript', description: 'Optional short snippet.' } },
            {
              name: 'results',
              type: 'array',
              maxRows: 3,
              fields: [
                {
                  type: 'row',
                  fields: [
                    { name: 'value', type: 'text', required: true, admin: { placeholder: '1,200' } },
                    { name: 'label', type: 'text', required: true, admin: { placeholder: 'signups in week one' } },
                  ],
                },
              ],
            },
          ],
        },
      ],
    },
  ],
}
