import type { MigrateDownArgs, MigrateUpArgs } from "@payloadcms/db-postgres";

import { importProjects } from "../seed/import";

/**
 * Jednokratni uvoz projekata sa starog sajta (lfkg.rs): tekstovi, naslovne za desktop i mobilni,
 * koordinate. Pokreće se sam pri deployu (`npm run ci` → `payload migrate`), jednom.
 * Postojeći projekti se ne menjaju (samo dobiju naslovne koje nemaju), pa nema duplikata.
 */
export async function up({ payload }: MigrateUpArgs): Promise<void> {
  await importProjects(payload, (line) => payload.logger.info(line));
}

export async function down(_args: MigrateDownArgs): Promise<void> {
  // Uvezeni sadržaj se ne briše automatski; urednici ga brišu u adminu ako treba.
}
