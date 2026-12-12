import type { CollectionConfig } from "payload";

/** Urednici sajta. Prvi nalog se pravi na /admin pri prvom otvaranju. */
export const Users: CollectionConfig = {
  slug: "users",
  labels: { singular: "Urednik", plural: "Urednici" },
  admin: { useAsTitle: "email", group: "Podešavanja" },
  auth: true,
  fields: [{ name: "name", label: "Ime", type: "text" }],
};
