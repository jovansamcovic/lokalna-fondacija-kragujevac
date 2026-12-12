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
      name: "photo",
      label: "Fotografija",
      type: "upload",
      relationTo: "media",
      admin: { description: "Bez fotografije kartica prikazuje boju i redni broj projekta." },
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
      name: "position",
      label: "Tačka na mapi",
      type: "group",
      admin: {
        position: "sidebar",
        description: "Samo za projekte vezane za jedno mesto. Koordinate: desni klik u Google mapama → kopiraj brojeve.",
      },
      fields: [
        { name: "lat", label: "Geografska širina (lat)", type: "number", min: 43.8, max: 44.3 },
        { name: "lng", label: "Geografska dužina (lng)", type: "number", min: 20.6, max: 21.2 },
      ],
    },
  ],
};
