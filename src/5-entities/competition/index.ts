/**
 * Konkursi fondacije. Tekuci konkurs je CURRENT_COMPETITION; kad se otvori novi,
 * dovoljno je promeniti ovaj objekat (rok, iznos, dokumenta) i dodati stari u ARCHIVE.
 */
export const CURRENT_COMPETITION = {
  number: 3,
  publishedAt: "2026-12-07",
  /** Rok za prijavu, po beogradskom vremenu. */
  deadline: "2027-01-02T18:00:00+01:00",
  deadlineLabel: "2. јануар 2027. у 18 часова",
  totalRsd: 650_000,
  minRsd: 50_000,
  maxRsd: 110_000,
  minProjects: 6,
  infoSession: "23. децембар",
  applyEmail: "office@lfkg.rs",
  /** Prijava preko sajta (forma sa PDF-om). */
  applyPath: "/konkurs/prijava",
  documents: [
    { label: "Отворен позив за иницијативе", file: "Отворен позив за иницијативе.docx" },
    { label: "Пријавни формулар", file: "Пријавни формулар.docx" },
    { label: "Како попунити формулар", file: "Како попунити формулар.docx" },
    { label: "Често постављана питања", file: "Често постављана питања.docx" },
  ],
} as const;

/** Dokumenta su u public/dokumenta/konkurs-3/ (npm run assets ih preuzima sa starog sajta). */
export function documentHref(file: string): string {
  return `/dokumenta/konkurs-${CURRENT_COMPETITION.number}/${encodeURIComponent(file)}`;
}

export const ARCHIVE = [
  {
    number: 2,
    period: "11. јануар – 11. фебруар 2026.",
    season: "зима 2026.",
    totalRsd: 650_000,
    supported: 8,
  },
  {
    number: 1,
    period: "25. март – 4. мај 2025.",
    season: "пролеће 2025.",
    totalRsd: 650_000,
    supported: 7,
  },
] as const;
