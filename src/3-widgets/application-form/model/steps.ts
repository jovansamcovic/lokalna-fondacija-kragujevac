import {
  ALL_PLACES,
  DECISIONS,
  DURATIONS,
  FORMS,
  HEARD,
  INVOLVE,
  POPULAR_PLACES,
  TARGET_GROUPS,
  THEMES,
  type ListKey,
  type StepId,
  type TextKey,
} from "@/src/5-entities/application";

/** Delovi prijave (traka napretka i natpis iznad pitanja). */
export const PARTS = ["Идеја", "Ваш тим", "Контакт"] as const;

/** id: koji deo provere (applicationProblems) pripada ovom koraku. */
type Base = { id: StepId; part: 0 | 1 | 2; q: string; hint: string };

export type Step =
  | { type: "intro" }
  | (Base & { type: "text"; key: TextKey; placeholder: string; rows: number; prompts?: string[]; maxWords?: number })
  | (Base & {
      type: "choice";
      key: TextKey;
      options: readonly string[];
      icons?: boolean;
      extra?: { key: TextKey; placeholder: string };
    })
  | (Base & { type: "multi"; key: ListKey; options: readonly string[]; extra?: { key: TextKey; placeholder: string } })
  | (Base & { type: "place" })
  | (Base & { type: "plan" })
  | (Base & { type: "budget" })
  | (Base & { type: "money" })
  | (Base & { type: "team" })
  | (Base & { type: "contact" })
  | { type: "review" }
  | { type: "thanks" };

export type QuestionStep = Extract<Step, { q: string }>;

/**
 * Redosled pitanja. Indeksi se koriste i u SECTION_STEPS (src/5-entities/application),
 * pa ako se redosled promeni, treba promeniti i tamo.
 */
export const STEPS: Step[] = [
  { type: "intro" },
  // 1 · IDEJA
  { type: "text", id: "naziv", part: 0, key: "naziv", q: "Како се зове ваша идеја?", hint: "Кратко, као наслов.", placeholder: "Нпр. Клупе и хлад у дворишту школе", rows: 1 },
  {
    type: "text",
    id: "sazetak",
    part: 0,
    key: "sazetak",
    q: "Испричај идеју укратко",
    hint: "Одговори на ова четири питања, у неколико реченица.",
    prompts: ["Ко то ради?", "За кога?", "Како?", "Зашто?"],
    placeholder: "Ми смо ђаци и родитељи из Станова. Хоћемо да у дворишту школе направимо хлад и клупе, да би…",
    rows: 7,
    maxWords: 350,
  },
  { type: "choice", id: "tema", part: 0, key: "tema", q: "Која је главна тема?", hint: "Изабери једну, ону која највише одговара.", options: THEMES.map(([form]) => form), icons: true },
  { type: "place", id: "kraj", part: 0, q: "Из ког сте краја?", hint: "Изабери насеље или село, или почни да куцаш." },
  {
    type: "text",
    id: "zajednica",
    part: 0,
    key: "zajednica",
    q: "Какав је ваш крај и шта му фали?",
    hint: "Опиши га као другу који никад није био тамо.",
    placeholder: "Нпр. Двориште школе је велико, али лети нема хлада и нема где да се седне…",
    rows: 5,
  },
  {
    type: "multi",
    id: "ciljna",
    part: 0,
    key: "ciljna",
    q: "Коме ће бити боље?",
    hint: "Може и више одговора.",
    options: TARGET_GROUPS,
    extra: { key: "ciljnaOpis", placeholder: "Отприлике колико људи? Нпр. око 200 ђака" },
  },
  {
    type: "text",
    id: "promena",
    part: 0,
    key: "promena",
    q: "Шта ће бити другачије кад завршите?",
    hint: "Шта ће људи моћи да раде што сад не могу?",
    placeholder: "Нпр. Деца ће за одмор имати хлад и где да седну и читају…",
    rows: 5,
  },
  { type: "plan", id: "plan", part: 0, q: "Како ћете то урадити?", hint: "Сваки корак је једна картица: шта радите, мало опширније како и у ком месецу. Све треба да буде готово до 31. августа 2027." },
  {
    type: "multi",
    id: "ukljuc",
    part: 0,
    key: "ukljuc",
    q: "Како ћете укључити друге?",
    hint: "Изабери шта планирате, па додај реченицу ако хоћеш.",
    options: INVOLVE,
    extra: { key: "ukljOpis", placeholder: "Још нешто? (није обавезно)" },
  },
  {
    type: "budget",
    id: "budget",
    part: 0,
    q: "Шта вам треба и колико кошта?",
    hint: "Сваки трошак је једна картица: шта је, за шта вам треба, колико комада и по којој цени. Збир се рачуна сам.",
  },
  // 2 · TIM
  {
    type: "choice",
    id: "oblik",
    part: 1,
    key: "oblik",
    q: "Ко сте ви?",
    hint: "Не морате бити регистровани.",
    options: FORMS.map(([form]) => form),
    extra: { key: "grupa", placeholder: "Назив групе, ако га имате (није обавезно)" },
  },
  { type: "choice", id: "trajanje", part: 1, key: "trajanje", q: "Колико дуго радите заједно?", hint: "Изабери једно.", options: DURATIONS.map(([form]) => form) },
  { type: "money", id: "money", part: 1, q: "", hint: "" },
  {
    type: "text",
    id: "nastanak",
    part: 1,
    key: "nastanak",
    q: "Како сте се скупили?",
    hint: "Како сте се упознали и шта вас је покренуло?",
    placeholder: "Нпр. Сви живимо у истој улици и стално причамо да нам фали…",
    rows: 5,
  },
  { type: "team", id: "team", part: 1, q: "Ко је у тиму?", hint: "Додајте сваког члана: име, узраст, пол и чиме се бави. Бројеве за пријаву рачунамо сами." },
  {
    type: "text",
    id: "ponos",
    part: 1,
    key: "ponos",
    q: "На шта сте поносни?",
    hint: "Нешто што сте већ урадили заједно и зашто вам је важно. Ако сте тек почели, напиши шта сте до сада договорили.",
    placeholder: "Нпр. Прошле зиме смо очистили парк и окупило се 30 комшија…",
    rows: 5,
  },
  // 3 · KONTAKT
  { type: "contact", id: "contact", part: 2, q: "Коме да се јавимо?", hint: "Особа која ће читати мејл и јављати се на телефон." },
  {
    type: "multi",
    id: "cuo",
    part: 2,
    key: "cuo",
    q: "Како сте чули за конкурс?",
    hint: "Може и више одговора.",
    options: HEARD.map(([form]) => form),
    extra: { key: "cuoOpis", placeholder: "Ако је нешто друго, шта?" },
  },
  { type: "review" },
  { type: "thanks" },
];

export const QUESTION_COUNT = STEPS.filter((step) => "q" in step).length;
export const REVIEW_STEP = STEPS.findIndex((step) => step.type === "review");
export const THANKS_STEP = STEPS.findIndex((step) => step.type === "thanks");

export { ALL_PLACES, DECISIONS, POPULAR_PLACES };
