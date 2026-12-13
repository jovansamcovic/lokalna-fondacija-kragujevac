import type { MigrateDownArgs, MigrateUpArgs } from "@payloadcms/db-postgres";

import { repairMedia } from "../seed/repair-media";

/**
 * Vraća u Blob fotografije koje je uvoz (`uvoz_stari_sajt`) upisao u bazu, a nije poslao u Blob.
 * Pokreće se sam pri deployu, jednom.
 */
export async function up({ payload }: MigrateUpArgs): Promise<void> {
  await repairMedia(payload, (line) => payload.logger.info(line));
}

export async function down(_args: MigrateDownArgs): Promise<void> {}
