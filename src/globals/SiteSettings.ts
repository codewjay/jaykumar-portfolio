import type { GlobalConfig } from 'payload'
import { isAdmin } from '../lib/access'
import { revalidateSite } from '../lib/revalidate'

export const SiteSettings: GlobalConfig = {
  slug: 'site-settings',
  label: 'Site settings',
  admin: { group: 'Settings' },
  access: { read: () => true, update: isAdmin },
  hooks: { afterChange: [({ doc }) => { revalidateSite(); return doc }] },
  fields: [
    {
      type: 'row',
      fields: [
        { name: 'available', type: 'checkbox', defaultValue: true, label: 'Available for work' },
        { name: 'availabilityText', type: 'text', defaultValue: 'Available for work' },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'email', type: 'email' },
        { name: 'city', type: 'text', defaultValue: 'Delhi' },
      ],
    },
    { name: 'resume', type: 'upload', relationTo: 'media', admin: { description: 'Upload your résumé PDF.' } },
    {
      type: 'row',
      fields: [
        { name: 'githubUsername', type: 'text', admin: { description: 'Powers the live “latest push” stat.' } },
        { name: 'linkedinUrl', type: 'text', label: 'LinkedIn URL' },
        { name: 'xUrl', type: 'text', label: 'X URL' },
      ],
    },
    { name: 'seeded', type: 'checkbox', defaultValue: false, admin: { hidden: true } },
  ],
}
