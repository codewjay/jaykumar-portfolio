import type { MigrateDownArgs, MigrateUpArgs } from '@payloadcms/db-postgres'

// This step used to insert placeholder content. The real content now comes from the
// `real_content` migration, so on a fresh database there is nothing to insert here.
// (Databases that already ran this step keep their record of it; nothing changes there.)
export async function up(_args: MigrateUpArgs): Promise<void> {}

export async function down(_args: MigrateDownArgs): Promise<void> {}
