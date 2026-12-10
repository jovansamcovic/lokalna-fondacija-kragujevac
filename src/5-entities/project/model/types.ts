export type Project = {
  slug: string;
  title: string;
  /** Ko je sproveo projekat. */
  team: string;
  /** Redni broj konkursa na kom je projekat podržan. */
  competition: 1 | 2;
  place: string;
  area: string;
  /** Ime fotografije u public/projekti/ (bez ekstenzije, .jpg), ili null ako je nema. */
  image: string | null;
  summary: string;
  body: string[];
  link?: { label: string; href: string };
  /**
   * Gde je projekat na mapi (WGS84). Samo za projekte vezane za jedno mesto;
   * projekti za ceo grad nemaju tačku. Za Šumarice i Bubanj su koordinate orijentira
   * (spomen-park, jezero Bubanj) – zameniti tačnom adresom kad se zna.
   */
  position?: { lat: number; lng: number };
};
