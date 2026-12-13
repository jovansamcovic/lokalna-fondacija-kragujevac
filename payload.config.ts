import path from "node:path";
import { fileURLToPath } from "node:url";

import { postgresAdapter } from "@payloadcms/db-postgres";
import { lexicalEditor } from "@payloadcms/richtext-lexical";
import { vercelBlobStorage } from "@payloadcms/storage-vercel-blob";
import { en } from "@payloadcms/translations/languages/en";
import { rs } from "@payloadcms/translations/languages/rs";
import { rsLatin } from "@payloadcms/translations/languages/rsLatin";
import { buildConfig } from "payload";
import sharp from "sharp";

import { Media } from "./cms/collections/media";
import { Projects } from "./cms/collections/projects";
import { Users } from "./cms/collections/users";

const dirname = path.dirname(fileURLToPath(import.meta.url));

/**
 * Payload CMS: admin na /admin, API na /api, u istoj Next aplikaciji.
 * Baza: Postgres (Neon), adresa iz DATABASE_URL (pravi je Neon integracija na Vercelu). Fotografije: Vercel Blob kad postoji BLOB_READ_WRITE_TOKEN,
 * inače lokalni folder media/ (samo za razvoj).
 */
export default buildConfig({
  admin: {
    user: Users.slug,
    importMap: { baseDir: dirname },
    meta: { titleSuffix: " — ЛФКГ" },
    // Bez Gravatar-a (spoljni servis); urednici imaju podrazumevanu ikonicu.
    avatar: "default",
  },
  collections: [Projects, Media, Users],
  editor: lexicalEditor(),
  secret: process.env.PAYLOAD_SECRET ?? "",
  db: postgresAdapter({
    pool: { connectionString: process.env.DATABASE_URL || process.env.DATABASE_URI || "" },
    migrationDir: path.resolve(dirname, "cms/migrations"),
    // Šema se menja samo migracijama (npm run payload migrate:create), nikad automatski:
    // `npm run seed` lokalno radi nad produkcionom bazom, pa ne sme da je menja usput.
    push: false,
  }),
  i18n: {
    supportedLanguages: { "rs-latin": rsLatin, rs, en },
    fallbackLanguage: "rs-latin",
  },
  graphQL: { disable: true },
  typescript: { outputFile: path.resolve(dirname, "cms/payload-types.ts") },
  sharp,
  plugins: [
    vercelBlobStorage({
      enabled: Boolean(process.env.BLOB_READ_WRITE_TOKEN),
      token: process.env.BLOB_READ_WRITE_TOKEN,
      alwaysInsertFields: true,
      // Slike idu direktno iz pregledača u Blob, pa važi i za fotografije sa telefona veće od 4,5 MB.
      clientUploads: true,
      collections: { media: { disablePayloadAccessControl: true } },
    }),
  ],
});
