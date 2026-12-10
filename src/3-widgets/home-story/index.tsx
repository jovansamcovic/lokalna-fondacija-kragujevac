"use client";

import { useTranslations } from "next-intl";
import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";

import { Link } from "@/src/i18n/navigation";
import { buttonClass } from "@/src/6-shared/ui/button";
import { DaysLeft } from "@/src/6-shared/ui/countdown";

import { useReveal } from "./lib/use-reveal";
import type { StoryFriend, StoryProject, StoryRound } from "./model/types";
import { Monument } from "./ui/monument";
import { ProjectSheet } from "./ui/project-sheet";
import { ProjectsMap } from "./ui/projects-map";
import { SolidarityCircle } from "./ui/solidarity-circle";

export type { StoryFriend, StoryProject, StoryRound } from "./model/types";

type Props = {
  projects: StoryProject[];
  friends: StoryFriend[];
  rounds: StoryRound[];
  minRsd: number;
  maxRsd: number;
  deadline: string;
  deadlineLabel: string;
};

const fmt = new Intl.NumberFormat("sr-RS");
const delay = (seconds: number) => ({ "--d": `${seconds}s` }) as CSSProperties;
const PRESETS = [500, 1000, 2000, 5000];
const STEP_COLORS = ["text-[#d97a3c]", "text-peri-ink", "text-[#6f9452]", "text-[#c39a1c]"];
/** Iste boje kao lukovi na krugu solidarnosti. */
const ROUND_COLORS = ["var(--color-orange)", "var(--color-leaf)", "var(--color-sun)", "var(--color-peri)"];

/** Broji od `from` do `to` kad se `run` promeni u true. */
function useCountUp(to: number, run: boolean, from = 0, ms = 1400) {
  const [value, setValue] = useState(to);
  useEffect(() => {
    if (!run) return;
    const duration = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 1 : ms;
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const k = Math.min(1, (now - start) / duration);
      setValue(Math.round(from + (to - from) * (1 - Math.pow(1 - k, 3))));
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [to, run, from, ms]);
  return value;
}

/**
 * Interaktivni deo naslovne, sa običnim skrolovanjem: uvod sa spomenikom i konkursom,
 * prijatelji fondacije, krug solidarnosti sa teglom (×2), projekti na Google mapi i krug konkursa.
 * Animacije svake sekcije počnu kad ona uđe u ekran.
 */
export function HomeStory({ projects, friends, rounds, minRsd, maxRsd, deadline, deadlineLabel }: Props) {
  const t = useTranslations("Story");
  const home = useTranslations("Home");
  const common = useTranslations("Common");
  const root = useRef<HTMLDivElement>(null);
  const seen = useReveal(root);

  const [amount, setAmount] = useState(1000);
  const [selected, setSelected] = useState<StoryProject | null>(null);
  const closeSheet = useCallback(() => setSelected(null), []);

  const coins = amount / 500;
  const circleOn = (seen.circle ?? 0) > 0;
  const doubled = useCountUp(amount * 2, circleOn, amount, 900);
  const ideas = useCountUp(projects.length, (seen.rounds ?? 0) > 0);
  const wide = projects.filter((p) => !p.position);
  const steps = home.raw("how.steps") as { title: string; text: string }[];

  return (
    <div ref={root}>
      {/* UVOD */}
      <section data-reveal="hero" className="relative overflow-hidden" aria-labelledby="naslov">
        <div className="mx-auto max-w-[1320px] px-5 pt-8 pb-14 sm:px-10 sm:pt-12 lg:pb-20">
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:gap-16">
            <div className="st-reveal">
              <p className="m-0 inline-flex items-center gap-2.5 rounded-full bg-white px-4 py-2 text-[14px] font-extrabold shadow-[inset_0_0_0_1.5px_rgba(36,22,110,0.12)]">
                <span className="st-live h-2.5 w-2.5 rounded-full bg-[#4f9a5a]" aria-hidden="true" />
                {home("kicker")}
              </p>
              <h1 id="naslov" className="m-0 mt-5 font-alt text-[clamp(40px,6vw,86px)] leading-[0.98] font-extrabold tracking-[-0.02em] text-balance">
                {t("hero.titleA")} <span className="text-peri-ink">{t("hero.titleB")}</span>
              </h1>
              <p className="m-0 mt-6 max-w-[540px] text-[clamp(17px,1.6vw,20px)] leading-[1.55] font-medium">{t("hero.lead")}</p>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link href="/konkurs" className={buttonClass("orange")}>
                  {home("apply")} →
                </Link>
                <Link href="/podrzi" className={buttonClass("outline")}>
                  {home("donate")}
                </Link>
                <a href="#krug" className="ml-1 inline-flex min-h-11 items-center font-bold text-indigo-700 underline underline-offset-4">
                  {t("hero.how")} ↓
                </a>
              </div>
            </div>
            <figure className="m-0 flex flex-col items-center max-lg:order-first">
              <Monument label={t("hero.monumentAlt")} className="st-art h-auto w-full max-w-[600px] max-lg:max-h-[42svh]" />
              <figcaption className="st-fill mt-1 text-center font-hand text-[clamp(18px,2vw,24px)] leading-tight text-indigo-700" style={delay(2.2)}>
                {t("hero.monument")}
              </figcaption>
            </figure>
          </div>

          {/* Treći konkurs u jednoj traci */}
          <dl className="st-facts m-0 mt-10 grid grid-cols-1 gap-px overflow-hidden rounded-[28px] bg-indigo text-cream sm:grid-cols-2 lg:mt-14 lg:grid-cols-[1.3fr_1fr_1.2fr_auto]">
            <div className="p-6">
              <dt className="tag bg-leaf">{home("noteRows.who")}</dt>
              <dd className="m-0 mt-3 text-[17px] leading-snug font-semibold">{home("noteRows.whoText")}</dd>
            </div>
            <div className="p-6">
              <dt className="tag bg-orange">{home("noteRows.how")}</dt>
              <dd className="cond m-0 mt-3 text-[30px] whitespace-nowrap">
                {fmt.format(minRsd)} – {fmt.format(maxRsd)} <span className="text-[0.6em]">{common("rsd")}</span>
              </dd>
            </div>
            <div className="p-6">
              <dt className="tag bg-cream">{home("noteRows.until")}</dt>
              <dd className="cond m-0 mt-3 text-[30px]">{deadlineLabel}</dd>
            </div>
            <div className="flex items-center justify-center bg-sun p-6 text-indigo">
              <DaysLeft deadline={deadline} className="cond text-center text-[28px] leading-none" />
            </div>
          </dl>
        </div>
      </section>

      {/* PRIJATELJI FONDACIJE */}
      <section className="fr-band" aria-label={t("friends")}>
        <span className="fr-label">{t("friends")}</span>
        <div className="fr-wrap">
          <div className="fr-track">
            {[0, 1].map((copy) => (
              <ul key={copy} aria-hidden={copy === 1}>
                {friends.map((friend) => (
                  <li key={friend.name}>
                    {friend.href ? (
                      <a href={friend.href} target="_blank" rel="noopener" title={friend.role} tabIndex={copy === 1 ? -1 : undefined}>
                        {friend.name}
                      </a>
                    ) : (
                      <span title={friend.role}>{friend.name}</span>
                    )}
                  </li>
                ))}
              </ul>
            ))}
          </div>
        </div>
      </section>

      {/* KRUG SOLIDARNOSTI: koraci + tegla */}
      <section id="krug" data-reveal="circle" className="scroll-mt-24" aria-labelledby="krug-naslov">
        <div className="mx-auto max-w-[1320px] px-5 py-20 sm:px-10 lg:py-28">
          <div className="mb-12 flex flex-wrap items-end gap-x-8 gap-y-2">
            <h2 id="krug-naslov" className="cond m-0 text-[clamp(48px,8vw,120px)] text-peri-ink">
              {t("circle.title")}
            </h2>
            <p className="m-0 -rotate-2 pb-2 font-hand text-[clamp(26px,2.6vw,34px)]">{t("circle.hand")}</p>
          </div>

          <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-[1fr_1fr] lg:gap-16">
            <ol className="st-steps m-0 list-none p-0">
              {steps.map((step, i) => (
                <li key={step.title} style={delay(0.15 + i * 0.15)}>
                  <span className={`cond ${STEP_COLORS[i % STEP_COLORS.length]}`}>0{i + 1}</span>
                  <div>
                    <h3>{step.title}</h3>
                    <p>{step.text}</p>
                  </div>
                </li>
              ))}
            </ol>

            <div className="st-calc">
              <p className="m-0 font-alt text-[22px] font-extrabold">{t("circle.calcTitle")}</p>
              <p className="cond m-0 mt-3 text-[clamp(52px,6vw,80px)] whitespace-nowrap">
                {fmt.format(amount)} <span className="text-[0.5em]">{common("rsd")}</span>
              </p>
              <input
                type="range"
                min={500}
                max={5000}
                step={500}
                value={amount}
                onChange={(e) => setAmount(Number(e.target.value))}
                aria-label={t("circle.amountLabel")}
                aria-valuetext={`${fmt.format(amount)} ${common("rsd")}`}
                className="st-range w-full"
              />
              <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label={t("circle.amountLabel")}>
                {PRESETS.map((value) => (
                  <button
                    key={value}
                    type="button"
                    aria-pressed={amount === value}
                    onClick={() => setAmount(value)}
                    className={[
                      "min-h-10 rounded-full px-4 text-[14px] font-bold",
                      amount === value ? "bg-indigo text-cream" : "bg-cream shadow-[inset_0_0_0_1.5px_rgba(36,22,110,0.15)]",
                    ].join(" ")}
                  >
                    {fmt.format(value)} {common("rsd")}
                  </button>
                ))}
              </div>

              <div className="mt-8 flex items-end justify-center gap-[clamp(10px,3vw,32px)]">
                <Jar label={t("circle.you")} count={coins} runKey={seen.circle ?? 0} />
                <span className="st-x2 cond self-center text-[clamp(44px,6vw,80px)] text-peri-ink" aria-hidden="true">
                  ×2
                </span>
                <Jar label={t("circle.partner")} count={coins} runKey={seen.circle ?? 0} partner wait={1} />
              </div>

              <p className="m-0 mt-6 text-[17px] font-semibold" aria-live="polite">
                {t("circle.result", { you: fmt.format(amount), double: fmt.format(doubled) })}
              </p>
              <Link href="/podrzi" className={buttonClass("orange", "mt-5")}>
                {t("circle.cta")} →
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* PROJEKTI NA MAPI */}
      <section data-reveal="map" className="bg-fog" aria-labelledby="mapa-naslov">
        <div className="mx-auto grid max-w-[1320px] grid-cols-1 items-center gap-10 px-5 py-20 sm:px-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16 lg:py-28">
          <div className="st-reveal">
            <p className="st-kicker">{t("map.kicker")}</p>
            <h2 id="mapa-naslov" className="st-h2">
              {t("map.titleA")} <span className="text-peri-ink">{t("map.titleB")}</span>
            </h2>
            <p className="st-lead m-0 mt-4">{t("map.text")}</p>
            <Link href="/projekti" className={buttonClass("dark", "mt-7")}>
              {t("map.all")} →
            </Link>
          </div>
          <div className="flex min-w-0 flex-col gap-3">
            <ProjectsMap projects={projects} onSelect={setSelected} className="st-map-box w-full" />
            <div className="flex min-w-0 flex-wrap items-center gap-2">
              <span className="mr-1 text-[13px] font-bold text-indigo-700">{t("map.wide")}:</span>
              {wide.map((p) => (
                <button
                  key={p.slug}
                  type="button"
                  onClick={() => setSelected(p)}
                  className="inline-flex min-h-10 items-center gap-2 rounded-full bg-white py-1 pr-3.5 pl-1 text-[13px] font-semibold shadow-[inset_0_0_0_1.5px_rgba(36,22,110,0.12)] hover:shadow-[inset_0_0_0_2px_var(--color-peri-ink)]"
                >
                  <span className={`st-pin st-pin-sm ${p.color}`}>{p.number}</span>
                  {p.title}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* DOSAD: krug konkursa */}
      <section data-reveal="rounds" aria-labelledby="krugovi-naslov">
        <div className="mx-auto grid max-w-[1320px] grid-cols-1 items-center gap-10 px-5 py-20 sm:px-10 lg:grid-cols-2 lg:gap-16 lg:py-28">
          <SolidarityCircle projects={projects} rounds={rounds} count={ideas} onSelect={setSelected} />
          <div className="st-reveal">
            <p className="st-kicker">{t("rounds.kicker")}</p>
            <h2 id="krugovi-naslov" className="st-h2">
              {t("rounds.titleA")} <span className="text-peri-ink">{t("rounds.titleB")}</span>
            </h2>
            <ol className="st-tl">
              {rounds.map((round, i) => (
                <li key={round.number}>
                  <span
                    className={round.open ? "st-tl-mk st-tl-open" : "st-tl-mk"}
                    style={round.open ? undefined : { background: ROUND_COLORS[i % ROUND_COLORS.length] }}
                    aria-hidden="true"
                  >
                    {!round.open && (
                      <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M3 8.5l3.2 3.2L13 4.8" />
                      </svg>
                    )}
                  </span>
                  <div>
                    <p className="st-tl-head">
                      <b>{common("competition", { number: round.number })}</b>
                      <span className={round.open ? "st-tl-chip st-tl-live" : "st-tl-chip"}>
                        {round.open ? t("rounds.open") : round.season}
                      </span>
                    </p>
                    {round.open ? (
                      <>
                        <p className="st-tl-sub">
                          {t("rounds.deadline", { date: deadlineLabel })} · <DaysLeft deadline={deadline} />
                        </p>
                        <Link href="/konkurs" className={buttonClass("orange", "mt-3")}>
                          {t("rounds.apply", { next: projects.length + 1 })} →
                        </Link>
                      </>
                    ) : (
                      <p className="st-tl-sub">
                        {t.rich("rounds.row", {
                          count: round.supported ?? 0,
                          amount: fmt.format(round.totalRsd ?? 0),
                          b: (chunks) => <strong>{chunks}</strong>,
                        })}
                      </p>
                    )}
                  </div>
                </li>
              ))}
            </ol>
            <div className="st-x2-note">
              <span aria-hidden="true">×2</span>
              <p>{t("rounds.double")}</p>
            </div>
          </div>
        </div>
      </section>

      <ProjectSheet project={selected} onClose={closeSheet} />
    </div>
  );
}

type JarProps = { label: string; count: number; runKey: number; partner?: boolean; wait?: number };

/** Tegla u koju padaju novčići (jedan novčić = 500 din). */
function Jar({ label, count, runKey, partner = false, wait = 0 }: JarProps) {
  const perRow = 3;
  return (
    <figure className="st-jar-sm m-0 flex flex-col items-center">
      <div className="st-jar relative">
        {runKey > 0 &&
          Array.from({ length: count }, (_, i) => (
            <span
              key={`${runKey}-${i}`}
              className={`st-coin ${partner ? "bg-peri" : "bg-sun"}`}
              style={
                {
                  left: `calc(${(i % perRow) * (100 / perRow)}% + ${Math.floor(i / perRow) % 2 ? 6 : 3}px)`,
                  bottom: `calc(${Math.floor(i / perRow)} * var(--coin) * 0.62 + 6px)`,
                  "--d": `${wait + i * 0.08}s`,
                } as CSSProperties
              }
            />
          ))}
      </div>
      <figcaption className="mt-3 text-center text-[14px] font-bold">{label}</figcaption>
    </figure>
  );
}
