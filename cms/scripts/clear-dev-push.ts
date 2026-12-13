/**
 * Pre `payload migrate` na Vercelu (npm run ci). Ranije verzije su u razvojnom režimu same
 * menjale šemu i ostavljale oznaku „dev“ u payload_migrations. Sa tom oznakom `payload migrate`
 * pita „da li da nastavim?“, a na Vercelu niko ne odgovara, pa bi tiho preskočio nove migracije.
 * Šema tada odgovara migracijama (push je od tada isključen), pa je oznaku bezbedno ukloniti.
 */
import config from "@payload-config";
import { getPayload } from "payload";

const payload = await getPayload({ config });
try {
  const { docs } = await payload.find({ collection: "payload-migrations", where: { batch: { equals: -1 } }, limit: 10 });
  if (docs.length > 0) {
    await payload.delete({ collection: "payload-migrations", where: { batch: { equals: -1 } } });
    console.log(`Uklonjena oznaka razvojnog režima (${docs.length}).`);
  }
} catch {
  // Prazna baza (još bez tabele migracija): nema šta da se ukloni.
}
process.exit(0);
