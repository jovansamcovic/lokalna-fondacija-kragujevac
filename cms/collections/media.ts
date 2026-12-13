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
      // Fajl sa istim imenom kao postojeća fotografija Payload preimenuje u „ime-1.jpg“, ali je pri
      // slanju direktno iz pregledača fajl već u Blob-u pod starim imenom: nova adresa vraća 404 i
      // slika se ne vidi. Zato takav upload odbijamo sa jasnom porukom, pre nego što nastane pokvaren zapis.
      async ({ operation, req }) => {
        const file = req.file as (typeof req.file & { clientUploadContext?: unknown }) | undefined;
        if (operation !== "create" || !file?.name || !file.clientUploadContext) return;
        const { totalDocs } = await req.payload.count({
          collection: "media",
          where: { filename: { equals: file.name } },
          req,
        });
        if (totalDocs > 0) {
          throw new APIError(
            `Fotografija „${file.name}“ već postoji. Izaberi je u „Odaberite iz postojećih“, ili preimenuj fajl na računaru pa ga ponovo otpremi.`,
            400,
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
