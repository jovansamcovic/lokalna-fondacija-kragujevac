import { CURRENT_COMPETITION } from "@/src/5-entities/competition";
import { translit } from "@/src/6-shared/lib/translit";

import { ADULT, AGES, ASSOCIATION, COST_KINDS, DURATIONS, FORMS, GENDERS, HEARD, INVOLVE, JOB_KINDS, MAX_BUDGET_ROWS, MAX_MEMBERS, MONTHS, TARGET_GROUPS, THEMES } from "../model/options";
import { EMPTY_APPLICATION, type ApplicationData, type BudgetItem, type Member } from "../model/types";

const fmt = new Intl.NumberFormat("sr-RS");

export const formatRsd = (value: number) => fmt.format(value);

export const wordCount = (text: string) => text.trim().split(/\s+/).filter(Boolean).length;

/** Iznos jednog troška: količina × cena po komadu. */
export const itemTotal = (item: BudgetItem) => Math.max(0, item.qty || 0) * Math.max(0, item.price || 0);

export const budgetTotal = (data: ApplicationData) => data.budget.reduce((sum, item) => sum + itemTotal(item), 0);

/** Članovi koji imaju bar nešto upisano. */
export const filledMembers = (data: ApplicationData) =>
  data.members.filter((m) => m.name.trim() || m.age || m.gender || m.jobKind || m.job.trim() || m.role.trim());

/** Broj članova, punoletnih, žena i muškaraca (za pregled i PDF). */
export function teamStats(data: ApplicationData) {
  const members = filledMembers(data);
  return {
    count: members.length,
    adults: members.filter((m) => m.age === ADULT).length,
    women: members.filter((m) => m.gender === GENDERS[0]).length,
    men: members.filter((m) => m.gender === GENDERS[1]).length,
  };
}

/** „Марија (18+, учитељица) – одговорна за пројекат“ */
export function memberLine(member: Member): string {
  const job = member.job.trim() || member.jobKind;
  const details = [member.age, job].filter(Boolean).join(", ");
  const head = `${member.name.trim() || "Члан"}${details ? ` (${details})` : ""}`;
  return member.role.trim() ? `${head} – ${member.role.trim()}` : head;
}

export type BudgetStatus = "low" | "ok" | "high";

export function budgetStatus(total: number): BudgetStatus {
  if (total < CURRENT_COMPETITION.minRsd) return "low";
  if (total > CURRENT_COMPETITION.maxRsd) return "high";
  return "ok";
}

export const isAssociation = (data: ApplicationData) => data.oblik === ASSOCIATION;

/** Nosilac projekta: naziv grupe ili udruženja, a ako ga nema, kontakt osoba. */
export const applicantName = (data: ApplicationData) => data.grupa.trim() || data.ime.trim();

/** PDF se zove po kontakt osobi: „Марија Петровић“ → „prijava-marija-petrovic.pdf“; bez imena: „prijava-nosilac-projekta.pdf“. */
export function pdfFileName(data: ApplicationData): string {
  const slug = translit(data.ime.trim())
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
  const stats = teamStats(data);
  const team = stats.count
    ? [
        `${stats.count} чланова (${stats.women} ж, ${stats.men} м), од тога ${stats.adults} пунолетних`,
        ...filledMembers(data).map((member, index) => `${index + 1}. ${memberLine(member)}`),
        data.odluka && `Одлучивање: ${data.odluka}`,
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
            .filter((step) => step.title.trim())
            .map((step, index) => {
              const when = step.months.length ? ` (${step.months.join(", ")})` : "";
              return `${index + 1}. ${step.title.trim()}${when}${step.desc.trim() ? `\n   ${step.desc.trim()}` : ""}`;
            })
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
            .filter((item) => item.name.trim() || itemTotal(item))
            .map((item, index) => ({
              n: index + 1,
              name:
                [item.name.trim() || "—", item.qty > 1 && item.price ? `${item.qty} × ${formatRsd(item.price)}` : "", item.why.trim()]
                  .filter(Boolean)
                  .join(" · "),
              price: formatRsd(itemTotal(item)),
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

/** Pravi ispravan ApplicationData od bilo čega (nepoznata polja se odbacuju, dužine se seku). */
export function sanitizeApplication(input: unknown): ApplicationData {
  const raw = (input && typeof input === "object" ? input : {}) as Record<string, unknown>;
  const out: ApplicationData = { ...EMPTY_APPLICATION };

  for (const key of Object.keys(EMPTY_APPLICATION) as (keyof ApplicationData)[]) {
    if (typeof EMPTY_APPLICATION[key] === "string") (out as Record<string, unknown>)[key] = str(raw[key]);
  }
  out.don = raw.don === "yes" || raw.don === "no" ? raw.don : "";
  out.ciljna = list(raw.ciljna, TARGET_GROUPS);
  out.ukljuc = list(raw.ukljuc, INVOLVE);
  out.cuo = list(raw.cuo, HEARD.map(([form]) => form));
  const rec = (row: unknown) => (row && typeof row === "object" ? (row as Record<string, unknown>) : {});
  const pick = (value: unknown, allowed: readonly string[]) => (typeof value === "string" && allowed.includes(value) ? value : "");
  const num = (value: unknown, max: number) => Math.min(max, Math.max(0, Math.floor(Number(value) || 0)));
  out.plan = (Array.isArray(raw.plan) ? raw.plan : []).slice(0, 12).map((row) => ({
    title: str(rec(row).title, 200),
    desc: str(rec(row).desc, 1500),
    months: list(rec(row).months, MONTHS),
  }));
  out.budget = (Array.isArray(raw.budget) ? raw.budget : []).slice(0, MAX_BUDGET_ROWS).map((row) => ({
    cat: pick(rec(row).cat, COST_KINDS),
    name: str(rec(row).name, 200),
    why: str(rec(row).why, 500),
    qty: num(rec(row).qty, 9999),
    price: num(rec(row).price, 9_999_999),
  }));
  out.members = (Array.isArray(raw.members) ? raw.members : []).slice(0, MAX_MEMBERS).map((row) => ({
    name: str(rec(row).name, 80),
    age: pick(rec(row).age, AGES),
    gender: pick(rec(row).gender, GENDERS),
    jobKind: pick(rec(row).jobKind, JOB_KINDS),
    job: str(rec(row).job, 120),
    role: str(rec(row).role, 200),
  }));
  return out;
}
