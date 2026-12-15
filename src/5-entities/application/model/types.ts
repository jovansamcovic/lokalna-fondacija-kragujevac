/** Jedan korak plana (kartica): kratak naziv, duži opis i meseci u kojima se radi. */
export type PlanStep = { title: string; desc: string; months: string[] };

/**
 * Jedan trošak (kartica): vrsta, naziv, za šta služi, količina × cena po komadu.
 * U PDF-u postaje red tabele „опис трошка / износ у РСД“.
 */
export type BudgetItem = { cat: string; name: string; why: string; qty: number; price: number };

/** Jedan član tima (kartica). Iz članova se računaju broj, punoletni i žene/muškarci. */
export type Member = { name: string; age: string; gender: string; jobKind: string; job: string; role: string };

/**
 * Sve što prijava sadrži. Polja prate „Пријавни формулар“ trećeg konkursa (DOCX),
 * samo su pitanja u formi napisana jednostavnije.
 */
export type ApplicationData = {
  // Ideja
  naziv: string;
  sazetak: string;
  tema: string;
  kraj: string;
  mesto: string;
  zajednica: string;
  ciljna: string[];
  ciljnaOpis: string;
  promena: string;
  plan: PlanStep[];
  ukljuc: string[];
  ukljOpis: string;
  budget: BudgetItem[];
  // Tim
  oblik: string;
  grupa: string;
  trajanje: string;
  b2025: string;
  b2026: string;
  don: "" | "yes" | "no";
  donacije: string;
  nastanak: string;
  members: Member[];
  odluka: string;
  ponos: string;
  // Kontakt
  ime: string;
  tel: string;
  mejl: string;
  web: string;
  cuo: string[];
  cuoOpis: string;
};

export const EMPTY_MEMBER: Member = { name: "", age: "", gender: "", jobKind: "", job: "", role: "" };

export const EMPTY_APPLICATION: ApplicationData = {
  naziv: "",
  sazetak: "",
  tema: "",
  kraj: "",
  mesto: "",
  zajednica: "",
  ciljna: [],
  ciljnaOpis: "",
  promena: "",
  plan: [{ title: "", desc: "", months: [] }],
  ukljuc: [],
  ukljOpis: "",
  budget: [{ cat: "", name: "", why: "", qty: 1, price: 0 }],
  oblik: "",
  grupa: "",
  trajanje: "",
  b2025: "",
  b2026: "",
  don: "",
  donacije: "",
  nastanak: "",
  members: [EMPTY_MEMBER, EMPTY_MEMBER, EMPTY_MEMBER],
  odluka: "",
  ponos: "",
  ime: "",
  tel: "",
  mejl: "",
  web: "",
  cuo: [],
  cuoOpis: "",
};

/** Polja koja su tekst (string), za generičke korake i proveru na serveru. */
export type TextKey = {
  [K in keyof ApplicationData]: ApplicationData[K] extends string ? K : never;
}[keyof ApplicationData];

/** Polja koja su lista izabranih opcija. */
export type ListKey = "ciljna" | "ukljuc" | "cuo";
