import { APIError, type CollectionConfig } from "payload";

import { revalidateAfterChange, revalidateAfterDelete } from "../hooks/revalidate";

/**
 * Fotografije. Na Vercelu idu iz pregledača direktno u Blob (clientUploads), pa i slike sa
 * telefona veće od 4,5 MB prolaze. Zato se original ne menja na serveru: bez smanjivanja,
 * pretvaranja u WebP i preimenovanja, jer bi novo ime fajla odstupilo od fajla koji je već
 * u Blob-u i upload bi pukao. Posetioci ionako dobijaju smanjenu sliku preko next/image.
 * Ćirilično ime fajla je bezbedno: u adresi je kodirano (%D0…), pa ga preslovljavanje ne dira.
 */
export const Media: CollectionConfig = {
  slug: "media",
  labels: { singular: "Fotografija", plural: "Fotografije" },
  admin: { group: "Sadržaj", defaultColumns: ["filename", "alt", "updatedAt"] },
  access: { read: () => true },
  upload: {
    mimeTypes: ["image/*"],
    imageSizes: [{ name: "card", width: 800, height: 600, position: "centre", formatOptions: { format: "webp", options: { quality: 78 } } }],
    adminThumbnail: "card",
    focalPoint: true,
  },
  hooks: {
    // Na Vercelu disk nije trajan: bez Blob-a upload ne može da uspe, pa urednik dobija jasnu poruku
    // umesto "Something went wrong".
    beforeOperation: [
      ({ operation }) => {
        if ((operation === "create" || operation === "update") && process.env.VERCEL && !process.env.BLOB_READ_WRITE_TOKEN) {
          throw new APIError(
            "Fotografije nisu podešene: na Vercelu nedostaje BLOB_READ_WRITE_TOKEN (Storage → Blob → poveži sa projektom, pa Redeploy).",
            500,
            undefined,
            true,
          );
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
