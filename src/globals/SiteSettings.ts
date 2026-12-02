import type { GlobalConfig } from 'payload'
import { httpUrl } from '../lib/validate'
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
    { name: 'resume', type: 'upload', relationTo: 'media', admin: { description: 'Optional PDF. Without one, the site links to the generated /cv page instead.' } },
    {
      type: 'row',
      fields: [
        { name: 'githubUsername', type: 'text', admin: { description: 'Shows your latest public push on the home page and a GitHub link in the footer.' } },
        { name: 'linkedinUrl', type: 'text', label: 'LinkedIn URL', validate: httpUrl },
        { name: 'xUrl', type: 'text', label: 'X URL', validate: httpUrl },
      ],
    },
    {
      name: 'whatsapp',
      type: 'text',
      label: 'WhatsApp number',
      admin: { description: 'Optional. International format, digits only (e.g. 919876543210). Adds a "Send on WhatsApp" option to the contact brief.' },
      validate: (v: unknown) => !v || (typeof v === 'string' && /^\d{8,15}$/.test(v)) || 'Digits only, with country code, no + or spaces.',
    },
    { name: 'seeded', type: 'checkbox', defaultValue: false, admin: { hidden: true } },
  ],
}
