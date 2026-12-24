/**
 * Konkursi fondacije. Tekuci konkurs je CURRENT_COMPETITION; kad se otvori novi,
 * dovoljno je promeniti ovaj objekat (rok, iznos) i dodati stari u ARCHIVE.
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
  infoSession: "23. децембра",
  /** Posle ovog trenutka najava info sesije nestaje sa sajta. */
  infoSessionEnds: "2026-12-23T23:59:00+01:00",
  applyEmail: "office@lfkg.rs",
  /** Prijava preko sajta (forma sa PDF-om). */
  applyPath: "/konkurs/prijava",
} as const;

/**
 * Da li prijave još traju. Na serveru važi u trenutku gradnje stranice (osvežava se na sat,
 * vidi `revalidate` u layout-u), a u pregledaču se proverava uživo: `useCompetitionOpen`.
 */
export const isCompetitionOpen = (now = Date.now()) => now < new Date(CURRENT_COMPETITION.deadline).getTime();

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
