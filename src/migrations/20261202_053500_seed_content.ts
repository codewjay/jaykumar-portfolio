import type { MigrateDownArgs, MigrateUpArgs } from '@payloadcms/db-postgres'

import { seedContent } from '../seed-content'

export async function up({ payload, req }: MigrateUpArgs): Promise<void> {
  await seedContent(payload, req)
}

export async function down(_args: MigrateDownArgs): Promise<void> {
  // Placeholder content is replaced from /admin, so there is nothing safe to undo here.
}
