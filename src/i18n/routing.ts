import { defineRouting } from "next-intl/routing";

/**
 * Sajt je na ćirilici (podrazumevano, bez prefiksa) i na latinici (/lat/).
 * Latinica se pravi automatski preslovljavanjem ćiriličnog teksta (src/6-shared/lib/translit.ts),
 * pa se sav tekst piše samo jednom: u messages/sr.json i u podacima u src/5-entities.
 * Obe verzije se indeksiraju (hreflang sr-Cyrl / sr-Latn), jer ljudi pretražuju i jednim i drugim pismom.
 */
export const routing = defineRouting({
  locales: ["sr-Cyrl", "sr-Latn"],
  defaultLocale: "sr-Cyrl",
  localePrefix: {
    mode: "as-needed",
    prefixes: { "sr-Latn": "/lat" },
  },
  localeDetection: false,
});

export type Locale = (typeof routing.locales)[number];

/** Putanja stranice u datom pismu, za kanonske linkove i sitemap ("/konkurs/" → "/lat/konkurs/"). */
export function localizedPath(locale: string, path: string): string {
  const clean = path.startsWith("/") ? path : `/${path}`;
  return locale === "sr-Latn" ? `/lat${clean}` : clean;
}
