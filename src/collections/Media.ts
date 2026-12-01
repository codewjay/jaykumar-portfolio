import type { CollectionConfig } from 'payload'
import { isAdmin } from '../lib/access'

export const Media: CollectionConfig = {
  slug: 'media',
  admin: { group: 'Content' },
  access: {
    read: () => true,
    create: isAdmin,
    update: isAdmin,
    delete: isAdmin,
  },
  fields: [
    {
      name: 'alt',
      type: 'text',
      required: true,
      admin: { description: 'Describe the image for screen readers (or the file name for a PDF).' },
    },
  ],
  upload: {
    mimeTypes: ['image/*', 'application/pdf'],
  },
}
