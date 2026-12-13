import type { MigrateDownArgs, MigrateUpArgs } from "@payloadcms/db-postgres";

import { repairMedia } from "../seed/repair-media";

/** Druga runda popravke: fotografije preimenovane zbog duplikata imena (npr. srce-landscape-2.jpeg). */
export async function up({ payload }: MigrateUpArgs): Promise<void> {
  await repairMedia(payload, (line) => payload.logger.info(line));
}

export async function down(_args: MigrateDownArgs): Promise<void> {}
