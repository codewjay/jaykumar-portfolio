import type { CollectionConfig } from 'payload'
import { isAdmin } from '../lib/access'

export const Media: CollectionConfig = {
  slug: 'media',
  admin: {
    group: 'Content',
    description: 'Project covers (16:9, at least 1600px wide), your portrait (4:5) and your résumé PDF.',
  },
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
    // Raster images and PDFs only. SVG is excluded on purpose: an uploaded SVG served from this
    // domain could carry script.
    mimeTypes: ['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'image/gif', 'application/pdf'],
  },
}
