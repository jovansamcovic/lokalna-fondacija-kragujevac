import type { MigrateDownArgs, MigrateUpArgs } from "@payloadcms/db-postgres";

/**
 * Bubanjska česma je posle uvoza postojala dvaput. Po dogovoru se briše ranije, ručno dodata
 * verzija; ostaje uvezena (`bubanjska-cesma`). Fotografije ostaju u Medijima.
 */
const SLUG = "obnova-bubanjske-cesme-kragujevac-obnavljaju-oni-koji-ga-vole";

export async function up({ payload }: MigrateUpArgs): Promise<void> {
  const { docs } = await payload.delete({
    collection: "projects",
    where: { slug: { equals: SLUG } },
    context: { skipRevalidate: true },
  });
  payload.logger.info(`🗑  obrisano ${docs.length} × ${SLUG}`);
}

export async function down(_args: MigrateDownArgs): Promise<void> {}
