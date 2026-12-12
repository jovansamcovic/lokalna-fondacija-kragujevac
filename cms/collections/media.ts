import type { CollectionConfig } from "payload";

import { revalidateAfterChange, revalidateAfterDelete } from "../hooks/revalidate";
import { slugify } from "../lib/slugify";

/**
 * Fotografije. Pri uploadu se smanjuju na najviše 2000 px i čuvaju kao WebP,
 * da slike sa telefona ne pojedu besplatnih 1 GB na Vercel Blob-u.
 */
export const Media: CollectionConfig = {
  slug: "media",
  labels: { singular: "Fotografija", plural: "Fotografije" },
  admin: { group: "Sadržaj", defaultColumns: ["filename", "alt", "updatedAt"] },
  access: { read: () => true },
  upload: {
    mimeTypes: ["image/*"],
    resizeOptions: { width: 2000, height: 2000, fit: "inside", withoutEnlargement: true },
    formatOptions: { format: "webp", options: { quality: 82 } },
    imageSizes: [{ name: "card", width: 800, height: 600, position: "centre", formatOptions: { format: "webp", options: { quality: 78 } } }],
    adminThumbnail: "card",
    focalPoint: true,
  },
  hooks: {
    // Ime fajla latinicom, bez razmaka: latinična verzija sajta preslovljava tekst,
    // pa bi ćirilično ime fajla u adresi slike postalo pogrešno.
    beforeOperation: [
      ({ req, operation }) => {
        if ((operation === "create" || operation === "update") && req.file?.name) {
          const dot = req.file.name.lastIndexOf(".");
          const base = dot > 0 ? req.file.name.slice(0, dot) : req.file.name;
          const ext = dot > 0 ? req.file.name.slice(dot).toLowerCase() : "";
          req.file.name = `${slugify(base) || "fotografija"}${ext}`;
        }
      },
    ],
    afterChange: [revalidateAfterChange],
    afterDelete: [revalidateAfterDelete],
  },
  fields: [
    {
      name: "alt",
      label: "Opis fotografije",
      type: "text",
      admin: { description: "Šta se vidi na slici (za čitače ekrana). Ćirilicom." },
    },
  ],
};
