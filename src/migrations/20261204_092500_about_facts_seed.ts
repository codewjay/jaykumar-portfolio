import type { MigrateDownArgs, MigrateUpArgs } from '@payloadcms/db-postgres'

/** Fills the new "Quick facts" list with what /about showed, with "Currently at" in place of "Based in". */
export async function up({ payload, req }: MigrateUpArgs): Promise<void> {
  const profile = (await payload.findGlobal({ slug: 'profile', req, depth: 0 })) as { facts?: unknown[] | null }
  if (profile.facts?.length) return

  await payload.updateGlobal({
    req,
    slug: 'profile',
    data: {
      facts: [
        { label: 'Currently at', value: 'Phagwara, India · IST' },
        { label: 'Education', value: 'B.Tech, Computer Science and Engineering · Lovely Professional University · 2024 – 2028' },
        { label: 'Status', value: 'Open to full-time roles, internships & freelance projects' },
        { label: 'Email', value: 'jaykrxo@gmail.com', href: 'mailto:jaykrxo@gmail.com' },
      ],
    } as never,
  })
}

export async function down(_args: MigrateDownArgs): Promise<void> {}
