/** Projekat kako ga prikazuje priča na početnoj (već u pismu stranice). */
export type StoryProject = {
  slug: string;
  title: string;
  place: string;
  area: string;
  summary: string;
  competition: number;
  /** Redni broj projekta (01–15), isti kao na polaroidima. */
  number: string;
  /** Boja polaroida kad nema fotografije. */
  color: string;
  photo: string | null;
  position?: { lat: number; lng: number };
};

export type StoryFriend = { name: string; role: string; href?: string };

export type StoryRound = {
  number: number;
  /** Broj podržanih projekata (za završene konkurse). */
  supported?: number;
  /** Kad je konkurs bio („пролеће 2025.“). */
  season?: string;
  totalRsd?: number;
  open?: boolean;
};
