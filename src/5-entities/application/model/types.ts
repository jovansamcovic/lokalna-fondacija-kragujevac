/** Jedna stavka plana: šta se radi i u kom mesecu. */
export type PlanRow = { what: string; when: string };

/** Jedan red budžeta, kao u tabeli Prijavnog formulara („опис трошка / износ у РСД“). */
export type BudgetRow = { name: string; price: string };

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
  plan: PlanRow[];
  ukljuc: string[];
  ukljOpis: string;
  budget: BudgetRow[];
  // Tim
  oblik: string;
  grupa: string;
  trajanje: string;
  b2025: string;
  b2026: string;
  don: "" | "yes" | "no";
  donacije: string;
  nastanak: string;
  broj: string;
  zene: string;
  muski: string;
  zanimanja: string;
  odluka: string;
  adult: boolean;
  ponos: string;
  // Kontakt
  ime: string;
  tel: string;
  mejl: string;
  web: string;
  cuo: string[];
  cuoOpis: string;
};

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
  plan: [
    { what: "", when: "Март" },
    { what: "", when: "Април" },
    { what: "", when: "Мај" },
  ],
  ukljuc: [],
  ukljOpis: "",
  budget: [
    { name: "", price: "" },
    { name: "", price: "" },
    { name: "", price: "" },
  ],
  oblik: "",
  grupa: "",
  trajanje: "",
  b2025: "",
  b2026: "",
  don: "",
  donacije: "",
  nastanak: "",
  broj: "",
  zene: "",
  muski: "",
  zanimanja: "",
  odluka: "",
  adult: false,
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
