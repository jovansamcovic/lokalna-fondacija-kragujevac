"use client";

import { useTranslations } from "next-intl";
import { useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

import { Link } from "@/src/i18n/navigation";
import { buttonClass } from "@/src/6-shared/ui/button";
import { DaysLeft } from "@/src/6-shared/ui/countdown";

import { useFitSteps, useTour } from "./lib/use-tour";
import type { StoryFriend, StoryProject, StoryRound } from "./model/types";
import { Monument } from "./ui/monument";
import { ProjectSheet } from "./ui/project-sheet";
import { ProjectsMap } from "./ui/projects-map";
import { SolidarityCircle } from "./ui/solidarity-circle";
import { TourNav } from "./ui/tour-nav";

export type { StoryFriend, StoryProject, StoryRound } from "./model/types";

type Props = {
  projects: StoryProject[];
  friends: StoryFriend[];
  rounds: StoryRound[];
  minRsd: number;
  maxRsd: number;
  deadline: string;
  deadlineLabel: string;
  email: string;
};

const fmt = new Intl.NumberFormat("sr-RS");
const delay = (seconds: number) => ({ "--d": `${seconds}s` }) as CSSProperties;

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

/** Jedna stanica ture: vidljiva je samo tekuća, ostale su van ekrana i nedostupne (inert). */
function Step({ index, current, labelledBy, children }: { index: number; current: number; labelledBy: string; children: ReactNode }) {
  const on = index === current;
  return (
    <section
      data-step
      data-on={on ? "" : undefined}
      className={["tr-step", on ? "tr-on" : "", index < current ? "tr-past" : ""].join(" ")}
      aria-labelledby={labelledBy}
      aria-hidden={!on}
      inert={!on}
    >
      {children}
    </section>
  );
}

/** Početna kao tura bez skrola: šest stanica kruga solidarnosti, kroz koje vodi strelica na ivici ekrana. */
export function HomeStory({ projects, friends, rounds, minRsd, maxRsd, deadline, deadlineLabel, email }: Props) {
  const t = useTranslations("Story");
  const home = useTranslations("Home");
  const common = useTranslations("Common");
  const stage = useRef<HTMLDivElement>(null);
  const names = t.raw("nav") as string[];
  const { current: active, visit: entered, go: goTo, goNext, goPrev } = useTour(names.length, stage);
  useFitSteps(stage);
  const [amount, setAmount] = useState(1000);
  const [selected, setSelected] = useState<StoryProject | null>(null);
  const closeSheet = useCallback(() => setSelected(null), []);

  const coins = amount / 500;
  const doubled = useCountUp(amount * 2, active === 2, amount);
  const ideas = useCountUp(projects.length, active === 4);
  const wide = projects.filter((p) => !p.position);

  return (
    <div className="story-tour">
      <div ref={stage} className="tr-stage" role="region" aria-live="polite">
      {/* 1 · IDEJA */}
      <Step index={0} current={active} labelledBy="prica-naslov">
        <div className="story-inner lg:grid-cols-[1.1fr_0.9fr]">
          <div className="st-reveal">
            <p className="m-0 inline-flex items-center gap-2.5 rounded-full bg-white px-4 py-2 text-[14px] font-extrabold shadow-[inset_0_0_0_1.5px_rgba(36,22,110,0.12)]">
              <span className="st-live h-2.5 w-2.5 rounded-full bg-[#4f9a5a]" aria-hidden="true" />
              {home("kicker")}
            </p>
            <h1 id="prica-naslov" className="st-h1 m-0 mt-[1.6svh] font-alt font-extrabold">
              {t("hero.titleA")} <span className="text-peri-ink">{t("hero.titleB")}</span>
            </h1>
            <p className="st-lead st-hero-lead m-0 mt-[1.6svh] max-w-[540px] font-medium">{t("hero.lead")}</p>
            <div className="mt-[3svh] flex flex-wrap items-center gap-x-5 gap-y-2">
              <button type="button" onClick={() => goTo(1)} className={buttonClass("dark", "st-btn")}>
                {t("hero.cta")} →
              </button>
              <Link href="/konkurs" className="min-h-11 content-center text-[15px] font-bold text-indigo-700 underline underline-offset-4">
                {t("hero.skip")}
              </Link>
            </div>
          </div>
          <figure className="m-0 flex flex-col items-center max-lg:order-first">
            <Monument label={t("hero.monumentAlt")} className="st-monument st-art h-auto w-full" />
            <figcaption className="st-fill st-caption mt-1 text-center font-hand text-[clamp(16px,2.2svh,24px)] leading-tight text-indigo-700" style={delay(2.2)}>
              {t("hero.monument")}
            </figcaption>
          </figure>
        </div>
      </Step>

      {/* 2 · TI DONIRAŠ */}
      <Step index={1} current={active} labelledBy="prica-ti">
        <div className="story-inner lg:grid-cols-2">
          <div className="st-reveal">
            <p className="st-kicker">{t("give.step")}</p>
            <h2 id="prica-ti" className="st-h2">{t("give.title")}</h2>
            <p className="st-lead m-0 mt-2">{t("give.text")}</p>
            <p className="cond m-0 mt-[2.5svh] text-[clamp(44px,7svh,76px)] whitespace-nowrap">
              {fmt.format(amount)} <span className="text-[0.5em]">{common("rsd")}</span>
            </p>
            <input
              type="range"
              min={500}
              max={5000}
              step={500}
              value={amount}
              onChange={(e) => setAmount(Number(e.target.value))}
              aria-label={t("give.amountLabel")}
              aria-valuetext={`${fmt.format(amount)} ${common("rsd")}`}
              className="st-range mt-2 w-full max-w-[420px]"
            />
            <p className="m-0 mt-2 text-[15px] font-semibold text-indigo-700">{t("give.where")}</p>
          </div>
          <div className="flex justify-center lg:order-first">
            <Jar label={t("give.jar")} count={coins} runKey={active === 1 ? entered : -1} />
          </div>
        </div>
      </Step>

      {/* 3 · ×2 */}
      <Step index={2} current={active} labelledBy="prica-dupla">
        <div className="story-inner lg:grid-cols-2">
          <div className="st-reveal">
            <p className="st-kicker">{t("double.step")}</p>
            <h2 id="prica-dupla" className="st-h2">{t("double.title")}</h2>
            <p className="cond m-0 mt-[2svh] text-[clamp(48px,8svh,96px)] whitespace-nowrap text-peri-ink" aria-live="polite">
              {fmt.format(doubled)} <span className="text-[0.5em]">{common("rsd")}</span>
            </p>
            <p className="st-lead m-0 mt-[2svh] max-w-[520px]">
              {t("double.text", { you: fmt.format(amount), double: fmt.format(amount * 2) })}
            </p>
          </div>
          <div className="flex items-end justify-center gap-[clamp(10px,3vw,36px)]">
            <Jar label={t("double.you")} count={coins} runKey={active === 2 ? entered : -1} small />
            <span className="st-x2 cond self-center text-[clamp(48px,8svh,96px)] text-peri-ink" aria-hidden="true">
              ×2
            </span>
            <Jar label={t("double.partner")} count={coins} runKey={active === 2 ? entered : -1} small partner wait={1.3} />
          </div>
        </div>
      </Step>

      {/* 4 · IDEJE U GRADU */}
      <Step index={3} current={active} labelledBy="prica-mapa">
        <div className="story-inner lg:grid-cols-[0.85fr_1.15fr]">
          <div className="st-reveal">
            <p className="st-kicker">{t("map.step")}</p>
            <h2 id="prica-mapa" className="st-h2">
              {t("map.titleA")} <span className="text-peri-ink">{t("map.titleB")}</span>
            </h2>
            <p className="st-lead st-map-text m-0 mt-2">{t("map.text")}</p>
            <Link href="/projekti" className={buttonClass("dark", "st-btn mt-[2.5svh] max-lg:hidden")}>
              {t("map.all")} →
            </Link>
          </div>
          <div className="flex min-w-0 flex-col gap-3">
            <ProjectsMap projects={projects} onSelect={setSelected} className="st-map-box w-full" />
            <div className="flex min-w-0 items-center gap-3">
              <span className="shrink-0 text-[13px] font-bold text-indigo-700">{t("map.wide")}</span>
              <ul className="st-chips m-0 flex min-w-0 list-none gap-2 overflow-x-auto p-0 pb-1">
                {wide.map((p) => (
                  <li key={p.slug} className="shrink-0">
                    <button
                      type="button"
                      onClick={() => setSelected(p)}
                      className="inline-flex min-h-10 items-center gap-2 rounded-full bg-white py-1 pr-3.5 pl-1 text-[13px] font-semibold whitespace-nowrap shadow-[inset_0_0_0_1.5px_rgba(36,22,110,0.12)] hover:shadow-[inset_0_0_0_2px_var(--color-peri-ink)]"
                    >
                      <span className={`st-pin st-pin-sm ${p.color}`}>{p.number}</span>
                      {p.title}
                    </button>
                  </li>
                ))}
                <li className="shrink-0 lg:hidden">
                  <Link
                    href="/projekti"
                    className="inline-flex min-h-10 items-center rounded-full bg-indigo px-4 text-[13px] font-bold whitespace-nowrap text-cream no-underline"
                  >
                    {t("map.all")} →
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </Step>

      {/* 5 · DOSAD: krug solidarnosti – dva zatvorena luka, treći otvoren */}
      <Step index={4} current={active} labelledBy="prica-krugovi">
        <div className="story-inner lg:grid-cols-2">
          <SolidarityCircle projects={projects} rounds={rounds} count={ideas} onSelect={setSelected} />
          <div className="st-reveal">
            <p className="st-kicker">{t("rounds.kicker")}</p>
            <h2 id="prica-krugovi" className="st-h2">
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
                        <Link href="/konkurs" className={buttonClass("orange", "st-btn st-optional mt-2")}>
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
            <div className="st-x2-note st-optional">
              <span aria-hidden="true">×2</span>
              <p>{t("rounds.double")}</p>
            </div>
          </div>
        </div>
      </Step>

      {/* 6 · TVOJ RED */}
      <Step index={5} current={active} labelledBy="prica-kraj">
        <div className="story-inner lg:grid-cols-[1.1fr_0.9fr]">
          <div className="st-reveal">
            <p className="st-kicker">{t("final.kicker")}</p>
            <h2 id="prica-kraj" className="st-h2">{t("final.title")}</h2>
            <p className="st-lead m-0 mt-2 max-w-[520px]">{t("final.lead")}</p>
            <p className="m-0 mt-[2.4svh] text-[15px] font-semibold text-indigo-700">
              {t("final.contact")}{" "}
              <a href={`mailto:${email}`} className="font-bold text-indigo">
                {email}
              </a>
            </p>
            <Link href="/projekti" className="mt-1 inline-flex min-h-11 items-center font-bold text-indigo underline underline-offset-4">
              {t("final.projects")} →
            </Link>
          </div>
          <div className="st-cards">
            <article className="st-card bg-sun" style={delay(0.3)}>
              <h3>{t("final.ideaTitle")}</h3>
              <p>
                {fmt.format(minRsd)} – {fmt.format(maxRsd)} {common("rsd")} · {home("noteRows.whoText")}
              </p>
              <p className="st-card-meta">
                {deadlineLabel} · <DaysLeft deadline={deadline} />
              </p>
              <Link href="/konkurs" className={buttonClass("dark", "st-btn")}>
                {t("final.apply")} →
              </Link>
            </article>
            <article className="st-card st-card-alt bg-peri" style={delay(0.45)}>
              <h3>{t("final.giveTitle")}</h3>
              <p>{t("final.giveText")}</p>
              <Link href="/podrzi" className={buttonClass("sun", "st-btn")}>
                {t("final.donate")} →
              </Link>
            </article>
          </div>
        </div>
      </Step>

      </div>
      <TourNav
        names={names}
        hints={t.raw("tour.hints") as string[]}
        current={active}
        friends={friends}
        onGo={goTo}
        onNext={goNext}
        onPrev={goPrev}
      />
      <ProjectSheet project={selected} onClose={closeSheet} />
    </div>
  );
}

/** Iste boje kao lukovi na krugu solidarnosti. */
const ROUND_COLORS = ["var(--color-orange)", "var(--color-leaf)", "var(--color-sun)", "var(--color-peri)"];

type JarProps = { label: string; count: number; runKey: number; small?: boolean; partner?: boolean; wait?: number };

/** Tegla u koju padaju novčići (jedan novčić = 500 din). */
function Jar({ label, count, runKey, small = false, partner = false, wait = 0 }: JarProps) {
  const perRow = small ? 3 : 4;
  return (
    <figure className={`m-0 flex flex-col items-center ${small ? "st-jar-sm" : "st-jar-lg"}`}>
      <div className="st-jar relative">
        {Array.from({ length: count }, (_, i) => (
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
