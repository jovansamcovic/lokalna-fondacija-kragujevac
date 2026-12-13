import type { SerializedEditorState } from "@payloadcms/richtext-lexical/lexical";

export type ProjectPhoto = {
  url: string;
  alt: string;
  width: number | null;
  height: number | null;
};

/** Projekat kako ga prikazuje sajt. Podaci dolaze iz Payload-a (kolekcija `projects`). */
export type Project = {
  slug: string;
  title: string;
  /** Ko je sproveo projekat. */
  team: string;
  /** Redni broj konkursa na kom je projekat podržan. */
  competition: number;
  place: string;
  area: string;
  /** Naslovna za računar (položena). */
  photo: ProjectPhoto | null;
  /** Naslovna za telefon (uspravna); bez nje se koristi `photo`. */
  photoMobile: ProjectPhoto | null;
  /** Fotografije na dnu stranice projekta, uspravne i položene izmešano. */
  gallery: ProjectPhoto[];
  summary: string;
  /** Priča o projektu (Lexical rich text). Za običan tekst: `projectText()`. */
  body: SerializedEditorState;
  link?: { label: string; href: string };
  /**
   * Gde je projekat na mapi (WGS84). Samo za projekte vezane za jedno mesto;
   * projekti za ceo grad nemaju tačku.
   */
  position?: { lat: number; lng: number };
};

/** Projekat bez priče: za kartice i klijentske komponente (manje podataka u pregledaču). */
export type ProjectSummary = Omit<Project, "body" | "gallery">;
