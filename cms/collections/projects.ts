import {
  BoldFeature,
  ItalicFeature,
  lexicalEditor,
  LinkFeature,
  OrderedListFeature,
  ParagraphFeature,
  UnorderedListFeature,
} from "@payloadcms/richtext-lexical";
import type { CollectionConfig } from "payload";

import { revalidateAfterChange, revalidateAfterDelete } from "../hooks/revalidate";
import { parseCoordinates } from "../lib/coordinates";
import { slugify } from "../lib/slugify";

const CYRILLIC_HINT = "Piši ćirilicom — latinična verzija sajta (/lat) pravi se automatski.";

export const Projects: CollectionConfig = {
  slug: "projects",
  labels: { singular: "Projekat", plural: "Projekti" },
  admin: {
    useAsTitle: "title",
    defaultColumns: ["title", "competition", "place", "_status", "updatedAt"],
    group: "Sadržaj",
    description: `Podržani projekti. Prikazuju se na početnoj (mapa i brojač), na stranici Projekti i imaju svoju stranicu. ${CYRILLIC_HINT}`,
    listSearchableFields: ["title", "team", "place"],
    preview: (doc) => (doc?.slug ? `/projekti/${doc.slug}/` : null),
  },
  defaultSort: ["competition", "id"],
  versions: { drafts: true, maxPerDoc: 20 },
  access: {
    // Posetioci (i javni API) vide samo objavljene projekte; prijavljeni urednici vide i nacrte.
    read: ({ req }) => (req.user ? true : { _status: { equals: "published" } }),
  },
  hooks: {
    afterChange: [revalidateAfterChange],
    afterDelete: [revalidateAfterDelete],
  },
  fields: [
    {
      name: "title",
      label: "Naziv projekta",
      type: "text",
      required: true,
    },
    {
      name: "summary",
      label: "Ukratko",
      type: "textarea",
      required: true,
      maxLength: 200,
      admin: { description: "Jedna rečenica. Ide na kartice, mapu i u opis za Google (do 200 znakova)." },
    },
    {
      type: "row",
      fields: [
        {
          name: "photo",
          label: "Naslovna — desktop (položena)",
          type: "upload",
          relationTo: "media",
          admin: {
            width: "50%",
            description: "Položena fotografija (npr. 3:2). Lista projekata i vrh stranice projekta na računaru.",
          },
        },
        {
          name: "photoMobile",
          label: "Naslovna — mobilni (uspravna)",
          type: "upload",
          relationTo: "media",
          admin: {
            width: "50%",
            description: "Uspravna fotografija (npr. 3:4). Na telefonu. Ako je nema, koristi se desktop naslovna.",
          },
        },
      ],
    },
    {
      name: "gallery",
      label: "Galerija",
      type: "upload",
      relationTo: "media",
      hasMany: true,
      admin: {
        description:
          "Fotografije na dnu stranice projekta. Mešaj uspravne i položene: raspoređuju se kao u časopisu. Klik otvara slajder preko celog ekrana.",
      },
    },
    {
      name: "body",
      label: "Priča o projektu",
      type: "richText",
      required: true,
      editor: lexicalEditor({
        features: () => [
          ParagraphFeature(),
          BoldFeature(),
          ItalicFeature(),
          UnorderedListFeature(),
          OrderedListFeature(),
          LinkFeature({ enabledCollections: [] }),
        ],
      }),
    },
    {
      type: "row",
      fields: [
        { name: "team", label: "Ko? (tim)", type: "text", required: true, admin: { width: "50%" } },
        { name: "area", label: "Šta? (oblast)", type: "text", required: true, admin: { width: "50%", description: "npr. Екологија, Спорт" } },
      ],
    },
    {
      name: "link",
      label: "Link projekta",
      type: "group",
      admin: { description: "Opciono, npr. sajt projekta." },
      fields: [
        {
          type: "row",
          fields: [
            { name: "label", label: "Tekst linka", type: "text", admin: { width: "50%" } },
            { name: "href", label: "Adresa (https://…)", type: "text", admin: { width: "50%" } },
          ],
        },
      ],
    },

    // ——— bočna kolona ———
    {
      name: "slug",
      label: "Adresa stranice",
      type: "text",
      unique: true,
      index: true,
      admin: {
        position: "sidebar",
        description: "Pravi se iz naziva ako ostane prazno (latinicom, npr. bubanjska-cesma).",
      },
      hooks: {
        beforeValidate: [
          ({ value, data }) => {
            const source = typeof value === "string" && value.trim() ? value : data?.title;
            return typeof source === "string" ? slugify(source) : value;
          },
        ],
      },
    },
    {
      name: "competition",
      label: "Konkurs (redni broj)",
      type: "number",
      required: true,
      min: 1,
      admin: { position: "sidebar", step: 1 },
    },
    {
      name: "place",
      label: "Gde? (mesto)",
      type: "text",
      required: true,
      defaultValue: "Крагујевац",
      admin: { position: "sidebar" },
    },
    {
      name: "coordinates",
      label: "Tačka na mapi",
      type: "text",
      // Čuva se kako je nalepljeno (virtuelno polje Payload prikazuje zaključano, pa ne može da se kuca).
      admin: {
        position: "sidebar",
        placeholder: "44.0128, 20.9114",
        description:
          "Samo za projekte vezane za jedno mesto. Google mape → desni klik na mesto → klik na brojeve (kopiraju se) → nalepi ovde. Prazno = projekat za ceo grad.",
      },
      validate: (value: string | null | undefined) => {
        if (!value || !value.trim()) return true;
        const point = parseCoordinates(value);
        if (!point) return "Upiši dve brojke, npr. 44.0128, 20.9114";
        if (point.lat < 43.8 || point.lat > 44.3 || point.lng < 20.6 || point.lng > 21.2)
          return "Tačka nije u okolini Kragujevca. Proveri da li su brojke u redosledu širina, dužina.";
        return true;
      },
      hooks: {
        // Prikaz: tačka uneta pre ovog polja (seed) kao "44.0128, 20.9114".
        afterRead: [
          ({ value, siblingData }) => {
            if (typeof value === "string" && value.trim()) return value;
            const position = siblingData?.position as { lat?: number | null; lng?: number | null } | undefined;
            return typeof position?.lat === "number" && typeof position?.lng === "number"
              ? `${position.lat}, ${position.lng}`
              : "";
          },
        ],
        // Čuvanje: nalepljeni tekst → position.lat / position.lng.
        beforeChange: [
          ({ value, siblingData }) => {
            if (typeof value !== "string") return value;
            const point = value.trim() ? parseCoordinates(value) : null;
            siblingData.position = point ?? { lat: null, lng: null };
            return value;
          },
        ],
      },
    },
    {
      name: "position",
      type: "group",
      admin: { hidden: true },
      fields: [
        { name: "lat", type: "number" },
        { name: "lng", type: "number" },
      ],
    },
  ],
};
