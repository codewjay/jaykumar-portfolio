import type { MigrateDownArgs, MigrateUpArgs } from '@payloadcms/db-postgres'

import { seedReal } from '../seed-real'

export async function up({ payload, req }: MigrateUpArgs): Promise<void> {
  await seedReal(payload, req)
}

export async function down(_args: MigrateDownArgs): Promise<void> {
  // Real content is edited from /admin from here on; there is nothing safe to undo.
}
