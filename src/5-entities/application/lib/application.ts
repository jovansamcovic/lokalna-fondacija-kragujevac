import { CURRENT_COMPETITION } from "@/src/5-entities/competition";
import { translit } from "@/src/6-shared/lib/translit";

import { ASSOCIATION, DURATIONS, FORMS, HEARD, INVOLVE, MAX_BUDGET_ROWS, TARGET_GROUPS, THEMES } from "../model/options";
import { EMPTY_APPLICATION, type ApplicationData } from "../model/types";

const fmt = new Intl.NumberFormat("sr-RS");

export const formatRsd = (value: number) => fmt.format(value);

export const wordCount = (text: string) => text.trim().split(/\s+/).filter(Boolean).length;

export const budgetTotal = (data: ApplicationData) =>
  data.budget.reduce((sum, row) => sum + (Number.parseInt(row.price, 10) || 0), 0);

export type BudgetStatus = "low" | "ok" | "high";

export function budgetStatus(total: number): BudgetStatus {
  if (total < CURRENT_COMPETITION.minRsd) return "low";
  if (total > CURRENT_COMPETITION.maxRsd) return "high";
  return "ok";
}

export const isAssociation = (data: ApplicationData) => data.oblik === ASSOCIATION;

/** Nosilac projekta: naziv grupe ili udruženja, a ako ga nema, kontakt osoba. */
export const applicantName = (data: ApplicationData) => data.grupa.trim() || data.ime.trim();

/** „Комшије из Станова“ → „prijava-komsije-iz-stanova.pdf“; bez naziva: „prijava-nosilac-projekta.pdf“. */
export function pdfFileName(data: ApplicationData): string {
  const slug = translit(applicantName(data))
    .toLowerCase()
    .replace(/đ/g, "dj")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
  return `prijava-${slug || "nosilac-projekta"}.pdf`;
}

export const isEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim());

/** Šta još fali da bi prijava smela da se pošalje (prazno = sve je u redu). */
export function missingForSubmit(data: ApplicationData): string[] {
  const missing: string[] = [];
  if (!data.adult) missing.push("Бар један члан тима мора имати 18 или више година.");
  if (!data.ime.trim()) missing.push("Упишите име контакт особе.");
  if (!isEmail(data.mejl)) missing.push("Упишите исправан мејл контакт особе.");
  if (!data.tel.trim()) missing.push("Упишите број телефона контакт особе.");
  return missing;
}

// ————————————————————————————————————————————————
// Odeljci prijave: isti podaci za pregled u formi i za PDF, pa izgledaju isto.
// ————————————————————————————————————————————————

export type CheckOption = { label: string; checked: boolean };

export type Field =
  | { kind: "text"; label: string; value: string }
  | { kind: "checks"; label: string; options: CheckOption[] }
  | { kind: "budget"; rows: { n: number; name: string; price: string }[]; total: string };

/** Odeljak sa korakom forme na koji vodi „Измени“. */
export type Section = { title: string; step: number; fields: Field[] };

const text = (label: string, value: string): Field => ({ kind: "text", label, value: value.trim() });

function checks(label: string, pairs: readonly (readonly [string, string])[], chosen: string[], other?: string): Field {
  return {
    kind: "checks",
    label,
    options: pairs.map(([form, official], index) => ({
      label: index === pairs.length - 1 && other !== undefined && other.trim() ? `${official}: ${other.trim()}` : official,
      checked: chosen.includes(form),
    })),
  };
}

const joined = (...parts: string[]) => parts.map((part) => part.trim()).filter(Boolean).join(" – ");

/** Koraci forme na koje vode dugmad „Измени“ (vidi STEPS u widgetu). */
export const SECTION_STEPS = { general: 17, group: 11, summary: 2, idea: 3, budget: 10 } as const;

export function applicationSections(data: ApplicationData): Section[] {
  const total = budgetTotal(data);
  const team = data.broj.trim()
    ? [
        `${data.broj.trim()} чланова` + (data.zene || data.muski ? ` (${data.zene || 0} ж, ${data.muski || 0} м)` : ""),
        data.zanimanja.trim() && `Занимања: ${data.zanimanja.trim()}`,
        data.odluka && `Одлучивање: ${data.odluka}`,
        data.adult ? "Бар један члан тима је пунолетан." : "",
      ]
        .filter(Boolean)
        .join("\n")
    : "";

  const money = isAssociation(data)
    ? text(
        "Годишњи буџет удружења за 2025. и 2026.",
        data.b2025 || data.b2026 ? `2025: ${data.b2025 || "—"} РСД\n2026: ${data.b2026 || "—"} РСД` : "",
      )
    : text(
        "Новчане донације или донације у натури (од кога)",
        data.don === "no" ? "Нисмо добијали донације." : data.don === "yes" ? data.donacije || "Да" : "",
      );

  return [
    {
      title: "1. Опште информације о предлогу пројекта",
      step: SECTION_STEPS.general,
      fields: [
        text("Назив неформалне групе / удружења", data.grupa),
        text("Насеље или крај из кога долазите", joined(data.kraj, data.mesto)),
        text("Контакт особа и број телефона", [data.ime, data.tel].map((s) => s.trim()).filter(Boolean).join(", ")),
        text("Мејл адреса", data.mejl),
        text("Сајт, Фејсбук или Инстаграм", data.web),
        checks("Како сте сазнали за конкурс", HEARD, data.cuo, data.cuoOpis),
      ],
    },
    {
      title: "2. Подаци о неформалној групи / удружењу",
      step: SECTION_STEPS.group,
      fields: [
        checks("Облик организовања", FORMS, [data.oblik]),
        checks("Дужина деловања", DURATIONS, [data.trajanje]),
        money,
        text("Како је група настала и шта вас је мотивисало", data.nastanak),
        text("Опис тима", team),
        text("Заједничке акције на које сте поносни", data.ponos),
      ],
    },
    {
      title: "3. Сажетак идеје (до 350 речи)",
      step: SECTION_STEPS.summary,
      fields: [text("Ко спроводи идеју, за кога, како и са којим циљем", data.sazetak)],
    },
    {
      title: "4. Опис идеје",
      step: SECTION_STEPS.idea,
      fields: [
        checks("Примарна област деловања", THEMES, [data.tema]),
        text("Опис локалне заједнице и контекста", data.zajednica),
        text("Циљна група", joined(data.ciljna.join(", "), data.ciljnaOpis)),
        text("Опис идеје и промене коју доноси", data.promena),
        text(
          "Кратак план реализације и кључне активности",
          data.plan
            .filter((row) => row.what.trim())
            .map((row) => `${row.when} – ${row.what.trim()}`)
            .join("\n"),
        ),
        text("Укључивање других чланова заједнице", [data.ukljuc.join(", "), data.ukljOpis.trim()].filter(Boolean).join(". ")),
      ],
    },
    {
      title: "5. Буџет",
      step: SECTION_STEPS.budget,
      fields: [
        {
          kind: "budget",
          rows: data.budget
            .filter((row) => row.name.trim() || row.price)
            .map((row, index) => ({
              n: index + 1,
              name: row.name.trim() || "—",
              price: row.price ? formatRsd(Number.parseInt(row.price, 10) || 0) : "—",
            })),
          total: formatRsd(total),
        },
      ],
    },
  ];
}

// ————————————————————————————————————————————————
// Čišćenje podataka koji stižu sa klijenta (server).
// ————————————————————————————————————————————————

const str = (value: unknown, max = 6000) => (typeof value === "string" ? value.slice(0, max) : "");
const list = (value: unknown, allowed: readonly string[]) =>
  Array.isArray(value) ? value.filter((item): item is string => typeof item === "string" && allowed.includes(item)) : [];
const digits = (value: unknown) => str(value, 12).replace(/\D/g, "");

/** Pravi ispravan ApplicationData od bilo čega (nepoznata polja se odbacuju, dužine se seku). */
export function sanitizeApplication(input: unknown): ApplicationData {
  const raw = (input && typeof input === "object" ? input : {}) as Record<string, unknown>;
  const out: ApplicationData = { ...EMPTY_APPLICATION };

  for (const key of Object.keys(EMPTY_APPLICATION) as (keyof ApplicationData)[]) {
    if (typeof EMPTY_APPLICATION[key] === "string") (out as Record<string, unknown>)[key] = str(raw[key]);
  }
  out.don = raw.don === "yes" || raw.don === "no" ? raw.don : "";
  out.adult = raw.adult === true;
  out.ciljna = list(raw.ciljna, TARGET_GROUPS);
  out.ukljuc = list(raw.ukljuc, INVOLVE);
  out.cuo = list(raw.cuo, HEARD.map(([form]) => form));
  out.plan = (Array.isArray(raw.plan) ? raw.plan : []).slice(0, 12).map((row) => ({
    what: str((row as Record<string, unknown>)?.what, 300),
    when: str((row as Record<string, unknown>)?.when, 20),
  }));
  out.budget = (Array.isArray(raw.budget) ? raw.budget : []).slice(0, MAX_BUDGET_ROWS).map((row) => ({
    name: str((row as Record<string, unknown>)?.name, 200),
    price: digits((row as Record<string, unknown>)?.price),
  }));
  return out;
}
