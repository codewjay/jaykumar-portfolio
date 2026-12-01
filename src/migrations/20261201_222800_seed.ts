import type { MigrateDownArgs, MigrateUpArgs } from '@payloadcms/db-postgres'

import { seed } from '../seed'

export async function up({ payload, req }: MigrateUpArgs): Promise<void> {
  await seed(payload, req)
}

export async function down(_args: MigrateDownArgs): Promise<void> {
  // Placeholder content is replaced from /admin, so there is nothing safe to undo here.
}
