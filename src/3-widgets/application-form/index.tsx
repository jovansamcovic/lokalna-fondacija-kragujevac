"use client";

import { useLocale } from "next-intl";
import { useEffect, useId, useRef, useState, useSyncExternalStore, useTransition, type ReactNode } from "react";

import { downloadApplicationPdf, submitApplication } from "@/src/4-features/application-submit";
import {
  applicationSections,
  ASSOCIATION,
  budgetStatus,
  budgetTotal,
  EMPTY_APPLICATION,
  formatRsd,
  isEmail,
  isAssociation,
  MAX_BUDGET_ROWS,
  missingForSubmit,
  MONTHS,
  pdfFileName,
  THEME_ICONS,
  wordCount,
  type ApplicationData,
  type ListKey,
  type TextKey,
} from "@/src/5-entities/application";
import { CURRENT_COMPETITION } from "@/src/5-entities/competition";
import { inScript } from "@/src/6-shared/lib/translit";
import { Monument } from "@/src/6-shared/ui/monument";

import { ALL_PLACES, DECISIONS, PARTS, POPULAR_PLACES, QUESTION_COUNT, REVIEW_STEP, STEPS, THANKS_STEP, type Step } from "./model/steps";
import { ApplicationPreview } from "./ui/preview";

const DRAFT_KEY = `lfkg-prijava-${CURRENT_COMPETITION.number}`;

type Draft = { data: ApplicationData; step: number };

function readDraft(): Draft | null {
  try {
    const raw = window.localStorage.getItem(DRAFT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<Draft>;
    if (!parsed.data) return null;
    return { data: { ...EMPTY_APPLICATION, ...parsed.data }, step: Math.min(Math.max(1, Number(parsed.step) || 1), REVIEW_STEP) };
  } catch {
    return null;
  }
}

const noop = () => () => {};

// Zajednički izgled kao na sajtu (ui-pill, dugmad sa 2 px zaobljenja, tanki indigo okvir).
const INPUT =
  "rounded-[2px] bg-[#fffdf6] px-4 py-3.5 text-[17px] font-medium text-indigo shadow-[inset_0_0_0_1.5px_rgba(36,22,110,0.22)] outline-none placeholder:text-[#8b86a8] focus:shadow-[inset_0_0_0_2px_var(--color-indigo)]";
const LABEL = "font-cond text-[13px] font-medium tracking-[0.12em] text-peri-ink uppercase";
const ADD = "min-h-11 self-start text-[15px] font-bold underline underline-offset-4";

function Chip({ selected, onClick, children, wide = false }: { selected: boolean; onClick: () => void; children: ReactNode; wide?: boolean }) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className={[
        "rounded-[2px] text-left text-[15px] font-bold transition-colors",
        wide ? "flex min-h-[112px] flex-col items-start gap-3 p-4" : "min-h-11 px-4 py-2.5",
        selected
          ? "bg-indigo text-cream"
          : "bg-[#fffdf6] text-indigo shadow-[inset_0_0_0_1.5px_rgba(36,22,110,0.15)] hover:shadow-[inset_0_0_0_1.5px_var(--color-indigo)]",
      ].join(" ")}
    >
      {children}
    </button>
  );
}

/** Prijava na konkurs, jedno pitanje po ekranu, sa PDF pregledom i slanjem na kraju. */
export function ApplicationForm() {
  const locale = useLocale();
  const tx = (text: string) => inScript(locale, text);
  const ids = useId();
  const heading = useRef<HTMLHeadingElement>(null);
  const top = useRef<HTMLDivElement>(null);

  const [step, setStep] = useState(0);
  const [data, setData] = useState<ApplicationData>(EMPTY_APPLICATION);
  const [error, setError] = useState("");
  const [blocked, setBlocked] = useState("");
  const [sentName, setSentName] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [pending, startTransition] = useTransition();
  const [downloading, startDownload] = useTransition();

  // Sačuvan nacrt (ista prijava na istom uređaju) nudi se na početku.
  const hasDraft = useSyncExternalStore(noop, () => !!window.localStorage.getItem(DRAFT_KEY), () => false);

  useEffect(() => {
    if (step === 0 || step === THANKS_STEP) return;
    try {
      window.localStorage.setItem(DRAFT_KEY, JSON.stringify({ data, step }));
    } catch {
      // Privatni režim ili pun prostor: forma radi i bez čuvanja.
    }
  }, [data, step]);

  const current = STEPS[step];
  const isQuestion = "q" in current;

  const set = <K extends keyof ApplicationData>(key: K, value: ApplicationData[K]) => {
    setBlocked("");
    setData((prev) => ({ ...prev, [key]: value }));
  };
  const setText = (key: TextKey) => (event: { target: { value: string } }) => set(key, event.target.value);
  const toggle = (key: ListKey, value: string) =>
    set(key, data[key].includes(value) ? data[key].filter((item) => item !== value) : [...data[key], value]);

  const go = (next: number) => {
    setError("");
    setBlocked("");
    setStep(next);
    requestAnimationFrame(() => {
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      top.current?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
      heading.current?.focus({ preventScroll: true });
    });
  };

  /** Šta sprečava „Даље“ na ovom koraku (prazno = može dalje). */
  const gate = (target: Step): string => {
    if (target.type === "team" && !data.adult) {
      return "Да бисте наставили, у тиму мора бити бар једна пунолетна особа (18 или више година). Она ће бити одговорна за пројекат пред фондацијом. Ако је имате, означите квадратић изнад.";
    }
    if (target.type === "contact") {
      if (!data.ime.trim()) return "Упишите име и презиме контакт особе.";
      if (!data.tel.trim()) return "Упишите број телефона, да можемо да вас позовемо.";
      if (!isEmail(data.mejl)) return "Мејл не изгледа исправно. Проверите да ли има @ и тачку, нпр. ime@primer.rs.";
    }
    return "";
  };

  const next = () => {
    const reason = gate(current);
    if (reason) {
      setBlocked(reason);
      return;
    }
    go(step + 1);
  };

  const start = (resume: boolean) => {
    const draft = resume ? readDraft() : null;
    if (draft) {
      setData(draft.data);
      go(draft.step);
    } else {
      setData(EMPTY_APPLICATION);
      go(1);
    }
  };

  const downloadPdf = () =>
    startDownload(async () => {
      const result = await downloadApplicationPdf(data);
      if (!result.ok) {
        setError(result.error);
        return;
      }
      const bytes = Uint8Array.from(atob(result.base64), (char) => char.charCodeAt(0));
      const url = URL.createObjectURL(new Blob([bytes], { type: "application/pdf" }));
      const link = document.createElement("a");
      link.href = url;
      link.download = result.fileName;
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 10_000);
    });

  const send = () => {
    const missing = missingForSubmit(data);
    if (missing.length) {
      setError(missing.join(" "));
      return;
    }
    startTransition(async () => {
      const result = await submitApplication(data, honeypot);
      if (!result.ok) {
        setError(result.error);
        return;
      }
      try {
        window.localStorage.removeItem(DRAFT_KEY);
      } catch {}
      setSentName(result.fileName);
      go(THANKS_STEP);
    });
  };

  // ————————— vrednosti za prikaz —————————
  const total = budgetTotal(data);
  const status = budgetStatus(total);
  const questionNumber = Math.min(step, QUESTION_COUNT);
  const progressStep = Math.min(step, REVIEW_STEP);
  const totalDots = REVIEW_STEP;

  const moneyQuestion = isAssociation(data)
    ? { q: "Колики вам је годишњи буџет?", hint: "Отприлике, за 2025. и 2026. годину." }
    : { q: "Да ли сте до сада добили неку помоћ?", hint: "Новац или ствари, од било кога (продавница, месна заједница, комшије)." };
  const q = current.type === "money" ? moneyQuestion.q : isQuestion ? current.q : "";
  const hint = current.type === "money" ? moneyQuestion.hint : isQuestion ? current.hint : "";

  const nextLabel =
    step === 0 ? "Крећемо" : step === QUESTION_COUNT ? "Направи PDF пријаву" : step === REVIEW_STEP ? "Пошаљи пријаву" : "Даље";

  return (
    <section className="ui-sec !pt-8 sm:!pt-12" aria-labelledby={`${ids}-q`}>
      <div ref={top} className="ui-wrap max-w-[820px] scroll-mt-24">
        {/* ————— UVOD ————— */}
        {current.type === "intro" && (
          <div className="flex flex-col gap-6" data-on="">
            <Monument label={tx("Споменик „Прекинути лет“ у Шумарицама")} className="st-art w-full max-w-[420px] self-center sm:self-start" />
            <p className="m-0 inline-flex items-center gap-2 text-[14px] font-bold text-indigo-700">
              <span className="h-2 w-2 rounded-full bg-[#4f9a5a]" aria-hidden="true" />
              {tx(`Конкурс 0${CURRENT_COMPETITION.number} је отворен · рок ${CURRENT_COMPETITION.deadlineLabel}`)}
            </p>
            <h1 id={`${ids}-q`} ref={heading} tabIndex={-1} className="ui-h1 outline-none">
              {tx("Имаш идеју?")} <em>{tx("Пријави је корак по корак.")}</em>
            </h1>
            <p className="ui-lead !mt-0">
              {tx("Три кратка дела: идеја, ваш тим и контакт. Свако питање има пример. На крају видиш PDF пријаве и шаљеш га фондацији једним кликом.")}
            </p>
            <div className="flex flex-col gap-3 border-t-[1.5px] border-indigo/15 pt-5">
              <span className={LABEL}>{tx("Пре почетка, треба вам")}</span>
              <span className="text-[17px] font-bold">{tx("Бар 3 особе у тиму, или удружење")}</span>
              <span className="text-[17px] font-bold">{tx("Бар 1 одрасла особа (18 или више година)")}</span>
              <span className="text-[17px] font-bold">
                {tx(`Идеја од ${formatRsd(CURRENT_COMPETITION.minRsd)} до ${formatRsd(CURRENT_COMPETITION.maxRsd)} динара`)}
              </span>
            </div>
          </div>
        )}

        {/* ————— PITANJE ————— */}
        {isQuestion && (
          <div className="flex flex-col gap-5">
            <p className="ui-kicker !mb-0">
              {tx(`Питање ${questionNumber} од ${QUESTION_COUNT} · ${PARTS[current.part]}`)}
            </p>
            <h1 id={`${ids}-q`} ref={heading} tabIndex={-1} className="ui-h2 outline-none">
              {tx(q)}
            </h1>
            <p className="m-0 text-[17px] leading-[1.55] text-indigo-700">{tx(hint)}</p>

            {current.type === "text" && (
              <>
                {current.prompts && (
                  <div className="flex flex-wrap gap-2">
                    {current.prompts.map((prompt) => (
                      <span key={prompt} className="rounded-[2px] bg-fog px-3 py-1.5 text-[14px] font-bold">
                        {tx(prompt)}
                      </span>
                    ))}
                  </div>
                )}
                {current.rows === 1 ? (
                  <input className={`${INPUT} w-full`} aria-labelledby={`${ids}-q`} placeholder={tx(current.placeholder)} value={data[current.key]} onChange={setText(current.key)} />
                ) : (
                  <textarea
                    className={`${INPUT} w-full resize-y leading-[1.55]`}
                    rows={current.rows}
                    aria-labelledby={`${ids}-q`}
                    placeholder={tx(current.placeholder)}
                    value={data[current.key]}
                    onChange={setText(current.key)}
                  />
                )}
                {current.maxWords ? (
                  <span
                    className={`text-[14px] ${wordCount(data[current.key]) > current.maxWords ? "font-bold text-[#b4441f]" : "text-indigo-700"}`}
                    aria-live="polite"
                  >
                    {tx(`${wordCount(data[current.key])} од ${current.maxWords} речи`)}
                    {wordCount(data[current.key]) > current.maxWords ? tx(" – скрати мало") : ""}
                  </span>
                ) : null}
              </>
            )}

            {current.type === "choice" && (
              <>
                <div className={current.icons ? "grid grid-cols-2 gap-2.5 sm:grid-cols-3" : "flex flex-wrap gap-2.5"} role="group" aria-labelledby={`${ids}-q`}>
                  {current.options.map((option) => (
                    <Chip key={option} wide={current.icons} selected={data[current.key] === option} onClick={() => set(current.key, option)}>
                      {current.icons && (
                        <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <path d={THEME_ICONS[option]} />
                        </svg>
                      )}
                      <span>{tx(option)}</span>
                    </Chip>
                  ))}
                </div>
                {current.extra && (
                  <input className={`${INPUT} w-full`} placeholder={tx(current.extra.placeholder)} aria-label={tx(current.extra.placeholder)} value={data[current.extra.key]} onChange={setText(current.extra.key)} />
                )}
                {current.key === "oblik" && data.oblik === ASSOCIATION && (
                  <p className="m-0 text-[15px] text-indigo-700">{tx("Удружење не сме да постоји дуже од 10 година.")}</p>
                )}
              </>
            )}

            {current.type === "multi" && (
              <>
                <div className="flex flex-wrap gap-2.5" role="group" aria-labelledby={`${ids}-q`}>
                  {current.options.map((option) => (
                    <Chip key={option} selected={data[current.key].includes(option)} onClick={() => toggle(current.key, option)}>
                      {tx(option)}
                    </Chip>
                  ))}
                </div>
                {current.extra && (
                  <input className={`${INPUT} w-full`} placeholder={tx(current.extra.placeholder)} aria-label={tx(current.extra.placeholder)} value={data[current.extra.key]} onChange={setText(current.extra.key)} />
                )}
              </>
            )}

            {current.type === "place" && (
              <>
                <div className="flex flex-wrap gap-2.5" role="group" aria-label={tx("Највећа насеља")}>
                  {POPULAR_PLACES.map((place) => (
                    <Chip key={place} selected={data.kraj === place} onClick={() => set("kraj", place)}>
                      {tx(place)}
                    </Chip>
                  ))}
                </div>
                <label className="flex flex-col gap-2">
                  <span className={LABEL}>{tx("Неко друго насеље или село")}</span>
                  <input className={`${INPUT} w-full`} list={`${ids}-places`} placeholder={tx("Почни да куцаш, нпр. Драча")} value={data.kraj} onChange={setText("kraj")} />
                  <datalist id={`${ids}-places`}>
                    {ALL_PLACES.map((place) => (
                      <option key={place} value={tx(place)} />
                    ))}
                  </datalist>
                </label>
                <label className="flex flex-col gap-2">
                  <span className={LABEL}>{tx("Тачно место (није обавезно)")}</span>
                  <input className={`${INPUT} w-full`} placeholder={tx("Улица, школа, парк…")} value={data.mesto} onChange={setText("mesto")} />
                </label>
              </>
            )}

            {current.type === "plan" && (
              <>
                {data.plan.map((row, index) => (
                  <div key={index} className="flex items-center gap-2.5">
                    <span className="ui-num w-7 shrink-0 text-[24px]">{index + 1}</span>
                    <input
                      className={`${INPUT} min-w-0 flex-1`}
                      aria-label={tx(`Корак ${index + 1}`)}
                      placeholder={tx(["Нпр. Купујемо саднице", "Садимо са комшијама", "Правимо клупе"][index] ?? "Следећи корак")}
                      value={row.what}
                      onChange={(event) => set("plan", data.plan.map((r, i) => (i === index ? { ...r, what: event.target.value } : r)))}
                    />
                    <select
                      className={`${INPUT} w-[120px] shrink-0 px-2`}
                      aria-label={tx(`Месец за корак ${index + 1}`)}
                      value={row.when}
                      onChange={(event) => set("plan", data.plan.map((r, i) => (i === index ? { ...r, when: event.target.value } : r)))}
                    >
                      {MONTHS.map((month) => (
                        <option key={month} value={month}>
                          {tx(month)}
                        </option>
                      ))}
                    </select>
                  </div>
                ))}
                <button type="button" className={ADD} onClick={() => set("plan", [...data.plan, { what: "", when: "Јун" }])}>
                  + {tx("Додај корак")}
                </button>
              </>
            )}

            {current.type === "budget" && (
              <>
                {data.budget.map((row, index) => (
                  <div key={index} className="flex gap-2.5">
                    <input
                      className={`${INPUT} min-w-0 flex-1`}
                      aria-label={tx(`Опис трошка ${index + 1}`)}
                      placeholder={tx(index === 0 ? "Нпр. Саднице (5 ком.)" : "Опис трошка")}
                      value={row.name}
                      onChange={(event) => set("budget", data.budget.map((r, i) => (i === index ? { ...r, name: event.target.value } : r)))}
                    />
                    <input
                      className={`${INPUT} w-[130px] shrink-0 text-right`}
                      inputMode="numeric"
                      aria-label={tx(`Износ у динарима ${index + 1}`)}
                      placeholder={tx("дин.")}
                      value={row.price ? formatRsd(Number(row.price)) : ""}
                      onChange={(event) =>
                        set("budget", data.budget.map((r, i) => (i === index ? { ...r, price: event.target.value.replace(/\D/g, "").slice(0, 7) } : r)))
                      }
                    />
                  </div>
                ))}
                {data.budget.length < MAX_BUDGET_ROWS && (
                  <button type="button" className={ADD} onClick={() => set("budget", [...data.budget, { name: "", price: "" }])}>
                    + {tx(`Додај трошак (још ${MAX_BUDGET_ROWS - data.budget.length})`)}
                  </button>
                )}
                <div className="flex flex-col gap-3 border-t-[1.5px] border-indigo/15 pt-4">
                  <div className="flex items-baseline justify-between">
                    <span className={LABEL}>{tx("Укупно")}</span>
                    <span className="ui-num text-[44px]">
                      {formatRsd(total)} <span className="text-[22px]">{tx("ДИН")}</span>
                    </span>
                  </div>
                  <div className="relative h-1.5 bg-fog" aria-hidden="true">
                    <div className="absolute inset-y-0 left-[31.25%] w-[37.5%] bg-sun/60" />
                    <div className="absolute inset-y-0 left-0 bg-indigo transition-[width]" style={{ width: `${Math.min(100, (total / 160_000) * 100)}%` }} />
                  </div>
                  <div className="flex justify-between text-[12px] font-semibold text-indigo-700" aria-hidden="true">
                    <span>0</span>
                    <span>50.000</span>
                    <span>110.000</span>
                    <span>160.000</span>
                  </div>
                  <p className={`m-0 text-[16px] font-bold ${status === "ok" ? "text-[#3b7a46]" : "text-[#b4441f]"}`} aria-live="polite">
                    {status === "low" && tx(`Још ${formatRsd(CURRENT_COMPETITION.minRsd - total)} дин. до најмањег износа (50.000).`)}
                    {status === "high" && tx(`Превише за ${formatRsd(total - CURRENT_COMPETITION.maxRsd)} дин. Највише је 110.000.`)}
                    {status === "ok" && tx("Супер, уклапа се у конкурс.")}
                  </p>
                </div>
              </>
            )}

            {current.type === "money" &&
              (isAssociation(data) ? (
                <div className="grid gap-4 sm:grid-cols-2">
                  {(["b2025", "b2026"] as const).map((key) => (
                    <label key={key} className="flex flex-col gap-2">
                      <span className={LABEL}>{tx(`Буџет за ${key.slice(1)}. (РСД)`)}</span>
                      <input className={`${INPUT} w-full`} inputMode="numeric" placeholder={tx("Нпр. 300.000")} value={data[key]} onChange={setText(key)} />
                    </label>
                  ))}
                </div>
              ) : (
                <>
                  <div className="flex flex-wrap gap-2.5" role="group" aria-labelledby={`${ids}-q`}>
                    <Chip selected={data.don === "yes"} onClick={() => set("don", "yes")}>
                      {tx("Да, добили смо")}
                    </Chip>
                    <Chip selected={data.don === "no"} onClick={() => set("don", "no")}>
                      {tx("Не, нисмо")}
                    </Chip>
                  </div>
                  {data.don === "yes" && (
                    <textarea
                      className={`${INPUT} w-full resize-y`}
                      rows={3}
                      aria-label={tx("Шта сте добили и од кога")}
                      placeholder={tx("Шта и од кога? Нпр. фарбе од продавнице, 5.000 дин. од месне заједнице")}
                      value={data.donacije}
                      onChange={setText("donacije")}
                    />
                  )}
                </>
              ))}

            {current.type === "team" && (
              <>
                <div className="grid grid-cols-3 gap-2.5">
                  {(
                    [
                      ["broj", "Укупно", "5"],
                      ["zene", "Жене", "3"],
                      ["muski", "Мушкарци", "2"],
                    ] as const
                  ).map(([key, label, example]) => (
                    <label key={key} className="flex flex-col gap-2">
                      <span className={LABEL}>{tx(label)}</span>
                      <input className={`${INPUT} w-full`} inputMode="numeric" placeholder={example} value={data[key]} onChange={(event) => set(key, event.target.value.replace(/\D/g, "").slice(0, 3))} />
                    </label>
                  ))}
                </div>
                <label className="flex flex-col gap-2">
                  <span className={LABEL}>{tx("Чиме се бавите?")}</span>
                  <input className={`${INPUT} w-full`} placeholder={tx("Нпр. три ђака, учитељица, тата столар")} value={data.zanimanja} onChange={setText("zanimanja")} />
                </label>
                <span className={LABEL}>{tx("Како одлучујете?")}</span>
                <div className="-mt-2 flex flex-wrap gap-2.5" role="group" aria-label={tx("Како одлучујете?")}>
                  {DECISIONS.map((option) => (
                    <Chip key={option} selected={data.odluka === option} onClick={() => set("odluka", option)}>
                      {tx(option)}
                    </Chip>
                  ))}
                </div>
                <label
                  className={[
                    "flex cursor-pointer items-start gap-3.5 rounded-[2px] p-4 text-[17px] font-bold transition-colors",
                    data.adult ? "bg-indigo text-cream" : blocked ? "bg-sun/40 shadow-[inset_0_0_0_2px_var(--color-indigo)]" : "bg-[#fffdf6] shadow-[inset_0_0_0_1.5px_rgba(36,22,110,0.22)]",
                  ].join(" ")}
                >
                  <input type="checkbox" className="mt-0.5 h-6 w-6 shrink-0 accent-sun" checked={data.adult} onChange={(event) => set("adult", event.target.checked)} />
                  <span>
                    {tx("Бар један члан тима има 18 или више година")}
                    <span className={`mt-1 block text-[14px] font-medium ${data.adult ? "text-cream/80" : "text-indigo-700"}`}>
                      {tx("Обавезно. Пунолетна особа је одговорна за пројекат.")}
                    </span>
                  </span>
                </label>
              </>
            )}

            {current.type === "contact" && (
              <div className="grid gap-4 sm:grid-cols-2">
                {(
                  [
                    ["ime", "Име и презиме", "Нпр. Марија Петровић", "text", "name"],
                    ["tel", "Телефон", "06x xxx xxxx", "tel", "tel"],
                    ["mejl", "Мејл", "ime@primer.rs", "email", "email"],
                    ["web", "Инстаграм, Фејсбук или сајт (није обавезно)", "@vasa.grupa", "text", "url"],
                  ] as const
                ).map(([key, label, placeholder, type, autoComplete]) => (
                  <label key={key} className="flex flex-col gap-2">
                    <span className={LABEL}>{tx(label)}</span>
                    <input className={`${INPUT} w-full`} type={type} autoComplete={autoComplete} placeholder={tx(placeholder)} value={data[key]} onChange={setText(key)} />
                  </label>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ————— PREGLED PDF-a ————— */}
        {current.type === "review" && (
          <div className="flex flex-col gap-5">
            <p className="ui-kicker !mb-0">{tx("Преглед пре слања")}</p>
            <h1 id={`${ids}-q`} ref={heading} tabIndex={-1} className="ui-h2 outline-none">
              {tx("Ово је ваша пријава.")} <em>{tx("Да ли је све тачно?")}</em>
            </h1>
            <p className="m-0 text-[17px] leading-[1.55] text-indigo-700">
              {tx("Овакав PDF шаљемо фондацији, у формату њиховог Пријавног формулара. Ако треба нешто да промените, кликните „Измени“.")}
            </p>
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-[2px] bg-white p-3.5 shadow-[inset_0_0_0_1.5px_rgba(36,22,110,0.12)]">
              <span className="flex min-w-0 items-center gap-3">
                <span className="grid h-11 w-9 shrink-0 place-items-end justify-center bg-indigo pb-1.5 text-[10px] font-extrabold text-cream" aria-hidden="true">
                  PDF
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-[15px] font-bold">{pdfFileName(data)}</span>
                  <span className="block text-[13px] text-indigo-700">{tx("А4 · Пријавни формулар ЛФКГ")}</span>
                </span>
              </span>
              <button type="button" onClick={downloadPdf} disabled={downloading} className="min-h-11 px-2 text-[15px] font-bold underline underline-offset-4 disabled:opacity-60">
                {downloading ? tx("Правим PDF…") : tx("Преузми PDF")}
              </button>
            </div>
            <ApplicationPreview ideaTitle={data.naziv} sections={applicationSections(data)} editLabel={tx("Измени")} onEdit={go} />
            {/* Zamka za botove: ljudi ovo polje ne vide. */}
            <input
              type="text"
              tabIndex={-1}
              autoComplete="off"
              aria-hidden="true"
              className="absolute -left-[9999px] h-px w-px opacity-0"
              value={honeypot}
              onChange={(event) => setHoneypot(event.target.value)}
            />
          </div>
        )}

        {/* ————— HVALA ————— */}
        {current.type === "thanks" && (
          <div className="flex flex-col gap-6" data-on="">
            <Monument label={tx("Споменик „Прекинути лет“ у Шумарицама")} className="st-art w-full max-w-[420px]" />
            <h1 id={`${ids}-q`} ref={heading} tabIndex={-1} className="ui-h1 outline-none">
              {tx("Хвала!")} <em>{tx("Ваша идеја је стигла.")}</em>
            </h1>
            <div className="ui-card flex flex-col gap-2 !p-5 text-[15px]">
              <span className={LABEL}>{tx("Послато фондацији")}</span>
              <span className="font-bold">{sentName}</span>
              <span className="text-indigo-700">{tx(`Јавићемо вам се на ${data.mejl.trim() || "ваш мејл"}.`)}</span>
            </div>
            <ol className="m-0 flex list-none flex-col gap-4 border-t-[1.5px] border-indigo/15 p-0 pt-5">
              {[
                [CURRENT_COMPETITION.deadlineLabel, "Затварамо пријаве"],
                ["Крај јануара", "Комисија бира идеје и јавља се мејлом"],
                ["До 31. августа 2027.", "Остварујете идеју у свом крају"],
              ].map(([when, what]) => (
                <li key={what}>
                  <span className={LABEL}>{tx(when)}</span>
                  <span className="block text-[18px] font-bold">{tx(what)}</span>
                </li>
              ))}
            </ol>
            <button type="button" onClick={downloadPdf} disabled={downloading} className="min-h-11 self-start text-[16px] font-bold underline underline-offset-4">
              {downloading ? tx("Правим PDF…") : tx("Преузми своју пријаву (PDF)")}
            </button>
          </div>
        )}

        {/* ————— PORUKE ————— */}
        {(blocked || error) && (
          <p role="alert" className="m-0 mt-6 rounded-[2px] bg-sun/45 px-4 py-3.5 text-[16px] font-semibold">
            {tx(blocked || error)}
          </p>
        )}

        {/* ————— DUGMAD I NAPREDAK ————— */}
        {current.type !== "thanks" && (
          <div className="mt-8 flex flex-col gap-6">
            {step === 0 ? (
              <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
                <button type="button" onClick={() => start(false)} className="inline-flex min-h-[52px] items-center rounded-[2px] bg-indigo px-6 text-[16px] font-extrabold text-cream hover:bg-indigo-700">
                  {tx(nextLabel)} →
                </button>
                {hasDraft && (
                  <button type="button" onClick={() => start(true)} className="min-h-11 text-[16px] font-bold underline underline-offset-4">
                    {tx("Настави сачувану пријаву")}
                  </button>
                )}
              </div>
            ) : (
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => go(step - 1)}
                  aria-label={tx("Назад")}
                  className="grid h-[52px] w-[52px] shrink-0 place-items-center rounded-[2px] shadow-[inset_0_0_0_1.5px_rgba(36,22,110,0.22)] hover:shadow-[inset_0_0_0_1.5px_var(--color-indigo)]"
                >
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true">
                    <path d="M15 5l-7 7 7 7" />
                  </svg>
                </button>
                <button
                  type="button"
                  onClick={step === REVIEW_STEP ? send : next}
                  disabled={pending}
                  aria-disabled={!!gate(current) || undefined}
                  className={[
                    "inline-flex min-h-[52px] flex-1 items-center justify-center rounded-[2px] px-6 text-[16px] font-extrabold transition-colors sm:flex-none",
                    gate(current) ? "bg-fog text-indigo-700" : "bg-indigo text-cream hover:bg-indigo-700",
                  ].join(" ")}
                >
                  {pending ? tx("Шаљем…") : `${tx(nextLabel)} →`}
                </button>
              </div>
            )}

            {step > 0 && (
              <div className="flex items-center gap-4" aria-hidden="true">
                <span className="w-14 shrink-0 font-cond text-[13px] tracking-[0.1em]">
                  {String(progressStep).padStart(2, "0")} / {totalDots}
                </span>
                <div className="relative flex h-4 flex-1 items-center justify-between">
                  <div className="absolute inset-x-0 top-[7px] h-[1.5px] bg-[#d6d3de]" />
                  <div className="absolute top-[7px] left-0 h-[1.5px] bg-indigo transition-[width]" style={{ width: `${((progressStep - 1) / (totalDots - 1)) * 100}%` }} />
                  {Array.from({ length: totalDots }, (_, index) => {
                    const n = index + 1;
                    return (
                      <span
                        key={n}
                        className={[
                          "relative rounded-full",
                          n === progressStep
                            ? "h-4 w-4 border-2 border-indigo bg-sun"
                            : n < progressStep
                              ? "h-[7px] w-[7px] bg-indigo"
                              : "h-[7px] w-[7px] border-[1.5px] border-[#a9a4c4] bg-cream",
                        ].join(" ")}
                      />
                    );
                  })}
                </div>
              </div>
            )}
            {step > 0 && <p className="m-0 text-[13px] text-indigo-700">{tx("Све што упишете чува се на овом уређају, па можете да наставите касније.")}</p>}
          </div>
        )}
      </div>
    </section>
  );
}
