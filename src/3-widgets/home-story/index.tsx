"use client";

import { useTranslations } from "next-intl";
import { useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

import { Link } from "@/src/i18n/navigation";
import { buttonClass } from "@/src/6-shared/ui/button";
import { DaysLeft } from "@/src/6-shared/ui/countdown";

import { useFitSegments, useSegmentPager, useSegmentVisibility } from "./lib/use-segment-pager";
import type { StoryFriend, StoryProject, StoryRound } from "./model/types";
import { Dock } from "./ui/dock";
import { Monument } from "./ui/monument";
import { ProjectSheet } from "./ui/project-sheet";
import { ProjectsMap } from "./ui/projects-map";

export type { StoryFriend, StoryProject, StoryRound } from "./model/types";

type Props = {
  projects: StoryProject[];
  friends: StoryFriend[];
  rounds: StoryRound[];
  fundRsd: number;
  minRsd: number;
  maxRsd: number;
  deadline: string;
  deadlineLabel: string;
  /** Žuta cedulja konkursa (server komponenta), prikazuje se na većim ekranima. */
  note: ReactNode;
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

/** Početna kao priča: šest segmenata preko celog ekrana, kroz koje se lista jedan po jedan. */
export function HomeStory({ projects, friends, rounds, fundRsd, minRsd, maxRsd, deadline, deadlineLabel, note }: Props) {
  const t = useTranslations("Story");
  const home = useTranslations("Home");
  const common = useTranslations("Common");
  const root = useRef<HTMLDivElement>(null);
  const { active, visit: entered, footerInView, goTo } = useSegmentPager(root);
  useSegmentVisibility(root);
  useFitSegments(root);

  const names = t.raw("nav") as string[];
  const [amount, setAmount] = useState(1000);
  const [selected, setSelected] = useState<StoryProject | null>(null);
  const closeSheet = useCallback(() => setSelected(null), []);

  const coins = amount / 500;
  const doubled = useCountUp(amount * 2, active === 2, amount);
  const ideas = useCountUp(projects.length, active === 4);
  const fund = useCountUp(fundRsd, active === 4);
  const wide = projects.filter((p) => !p.position);
  const totalIdeas = rounds.reduce((sum, r) => sum + (r.supported ?? 0), 0);

  return (
    <div ref={root} className="story">
      {/* 1 · IDEJA */}
      <section data-seg className="story-seg" aria-labelledby="prica-naslov">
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
                {t("hero.cta")} ↓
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
      </section>

      {/* 2 · TI DONIRAŠ */}
      <section data-seg className="story-seg" aria-labelledby="prica-ti">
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
      </section>

      {/* 3 · ×2 */}
      <section data-seg className="story-seg" aria-labelledby="prica-dupla">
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
      </section>

      {/* 4 · IDEJE U GRADU */}
      <section data-seg className="story-seg" aria-labelledby="prica-mapa">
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
      </section>

      {/* 5 · DOSAD: dva zatvorena kruga, treći otvoren */}
      <section data-seg className="story-seg" aria-labelledby="prica-krugovi">
        <div className="story-inner lg:grid-cols-[0.9fr_1.1fr]">
          <div className="st-reveal">
            <p className="st-kicker">{t("rounds.kicker")}</p>
            <h2 id="prica-krugovi" className="st-h2">
              {t("rounds.titleA")} <span className="text-peri-ink">{t("rounds.titleB")}</span>
            </h2>
            <dl className="m-0 mt-[3svh] grid grid-cols-3 gap-2.5 sm:gap-4">
              <Stat value={fmt.format(ideas)} label={t("rounds.projects")} color="bg-orange" />
              <Stat value={fmt.format(fund)} label={t("rounds.fund")} color="bg-sun" />
              <Stat value="×2" label={t("rounds.double")} color="bg-peri" />
            </dl>
          </div>
          <ol className="m-0 grid list-none grid-cols-3 gap-[clamp(8px,2vw,28px)] p-0 lg:order-first">
            {rounds.map((round, i) => (
              <li key={round.number} className="flex flex-col items-center text-center">
                <Ring round={round} index={i} label={common("competition", { number: round.number })} />
                <p className="m-0 mt-2 text-[clamp(13px,1.8svh,16px)] leading-tight font-bold">
                  {common("competition", { number: round.number })}
                </p>
                <p className="m-0 mt-0.5 text-[clamp(12px,1.6svh,14px)] leading-tight font-semibold text-indigo-700">
                  {round.open ? (
                    <>
                      {t("rounds.open")} · <DaysLeft deadline={deadline} />
                    </>
                  ) : (
                    <>
                      {t("rounds.closed")} · {t("rounds.ideas", { count: round.supported ?? 0 })}
                    </>
                  )}
                </p>
              </li>
            ))}
          </ol>
          <p className="sr-only">{t("rounds.ideas", { count: totalIdeas })}</p>
        </div>
      </section>

      {/* 6 · TVOJ RED */}
      <section data-seg className="story-seg" aria-labelledby="prica-kraj">
        <div className="story-inner lg:grid-cols-[1.1fr_0.9fr]">
          <div className="st-reveal">
            <p className="st-kicker">{t("final.kicker")}</p>
            <h2 id="prica-kraj" className="st-h2">{t("final.title")}</h2>
            <p className="st-lead m-0 mt-2 max-w-[520px]">{t("final.lead")}</p>
            <div className="mt-[3svh] flex flex-wrap gap-2.5">
              <Link href="/konkurs" className={buttonClass("orange", "st-btn")}>
                {t("final.apply")} →
              </Link>
              <Link href="/podrzi" className={buttonClass("sun", "st-btn")}>
                {t("final.donate")}
              </Link>
              <Link href="/projekti" className={buttonClass("outline", "st-btn st-optional")}>
                {t("final.projects")}
              </Link>
            </div>
          </div>
          {/* Na telefonu sažeta cedulja, na većem ekranu cela. */}
          <div className="rotate-[-1.5deg] border-[1.5px] border-indigo bg-sun p-4 shadow-[0_14px_26px_-16px_rgba(36,22,110,0.5)] lg:hidden">
            <p className="m-0 font-alt text-[19px] font-extrabold">{home("noteTitle")}</p>
            <dl className="m-0 mt-2.5 grid grid-cols-[auto_1fr] items-baseline gap-x-3 gap-y-1.5 text-[14px] leading-snug font-semibold">
              <dt className="tag bg-leaf">{home("noteRows.who")}</dt>
              <dd className="m-0">{home("noteRows.whoText")}</dd>
              <dt className="tag bg-orange">{home("noteRows.how")}</dt>
              <dd className="m-0 whitespace-nowrap">
                {fmt.format(minRsd)} – {fmt.format(maxRsd)} {common("rsd")}
              </dd>
              <dt className="tag bg-cream">{home("noteRows.until")}</dt>
              <dd className="m-0">
                {deadlineLabel} · <DaysLeft deadline={deadline} />
              </dd>
            </dl>
          </div>
          <div className="hidden lg:block">{note}</div>
        </div>
      </section>

      <Dock names={names} active={active} hidden={footerInView} friends={friends} onGo={goTo} />
      <ProjectSheet project={selected} onClose={closeSheet} />
    </div>
  );
}

function Stat({ value, label, color }: { value: string; label: string; color: string }) {
  return (
    <div className={`${color} flex flex-col-reverse justify-end rounded-[18px] p-3 sm:rounded-[22px] sm:p-5`}>
      <dt className="mt-1.5 text-[clamp(11px,1.6svh,15px)] leading-tight font-semibold">{label}</dt>
      <dd className="cond m-0 text-[clamp(22px,min(5.6vw,4.6svh),52px)] whitespace-nowrap">{value}</dd>
    </div>
  );
}

const RING_COLORS = ["var(--color-orange)", "var(--color-leaf)", "var(--color-peri-ink)"];

/** Krug konkursa: završeni se zatvore, tekući ostaje otvoren i pulsira. */
function Ring({ round, index, label }: { round: StoryRound; index: number; label: string }) {
  return (
    <svg viewBox="0 0 120 120" className="st-ring h-auto w-full max-w-[min(30vw,24svh,190px)]" role="img" aria-label={label}>
      <circle cx="60" cy="60" r="48" fill="none" stroke="currentColor" strokeOpacity=".1" strokeWidth="12" />
      <circle
        cx="60"
        cy="60"
        r="48"
        fill="none"
        stroke={RING_COLORS[index % RING_COLORS.length]}
        strokeWidth="12"
        strokeLinecap="round"
        pathLength={1}
        transform="rotate(-90 60 60)"
        className={round.open ? "st-arc st-arc-open" : "st-arc"}
        style={delay(0.3 + index * 0.5)}
      />
      <text x="60" y="58" textAnchor="middle" className="cond" fontSize="40" fill="currentColor">
        {String(round.number).padStart(2, "0")}
      </text>
      {round.open ? (
        <circle className="st-live" cx="60" cy="82" r="5" fill="#4f9a5a" />
      ) : (
        <path
          className="st-draw"
          style={delay(1 + index * 0.5)}
          pathLength={1}
          d="M50 80 l7 7 l14 -14"
          fill="none"
          stroke="currentColor"
          strokeWidth="5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
    </svg>
  );
}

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
