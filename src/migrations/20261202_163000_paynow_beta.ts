import type { MigrateDownArgs, MigrateUpArgs } from '@payloadcms/db-postgres'

/** PayNow can be installed and tested, so it is shown as Beta rather than In progress. */
export async function up({ payload, req }: MigrateUpArgs): Promise<void> {
  const found = await payload.find({ req, collection: 'projects', where: { slug: { equals: 'paynow' } }, limit: 1, depth: 0 })
  if (found.docs[0]) {
    await payload.update({ req, collection: 'projects', id: found.docs[0].id, data: { status: 'beta', _status: 'published' } as never })
  }
}

export async function down(_args: MigrateDownArgs): Promise<void> {}
