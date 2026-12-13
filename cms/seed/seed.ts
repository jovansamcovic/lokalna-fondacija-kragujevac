/**
 * Uvoz projekata sa starog sajta u bazu, lokalno: `npm run seed` (sa produkcionim .env).
 * Na Vercelu isto radi jednokratna migracija `uvoz_stari_sajt`. Detalji: ./import.ts.
 */
import config from "@payload-config";
import { getPayload } from "payload";

import { importProjects } from "./import";

const payload = await getPayload({ config });
await importProjects(payload);
console.log("Gotovo. Da bi se promene videle na sajtu: u adminu otvori bilo koji projekat i klikni Objavljivanje (ili Redeploy na Vercelu).");
process.exit(0);
