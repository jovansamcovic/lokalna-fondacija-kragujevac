"use client";

import { useTranslations } from "next-intl";
import { useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

import { Link } from "@/src/i18n/navigation";
import { useCompetitionOpen } from "@/src/5-entities/competition/lib/use-competition-open";
import { ORG } from "@/src/6-shared/config";
import { DaysLeft } from "@/src/6-shared/ui/countdown";
import { AuthorCredit } from "@/src/6-shared/ui/author-credit";

import { useFitSteps, useFlow } from "./lib/use-flow";
import type { StoryFriend, StoryProject, StoryRound } from "./model/types";
import { Monument } from "@/src/6-shared/ui/monument";
import { ProjectSheet } from "./ui/project-sheet";
import { ProjectsMap } from "./ui/projects-map";

export type { StoryFriend, StoryProject, StoryRound } from "./model/types";
export { ProjectsMap } from "./ui/projects-map";

type Props = {
  projects: StoryProject[];
  friends: StoryFriend[];
  rounds: StoryRound[];
  /** Da li su prijave trajale kad je stranica izgrađena; u pregledaču se proverava uživo. */
  openAtBuild: boolean;
  minRsd: number;
  maxRsd: number;
  deadline: string;
  deadlineLabel: string;
};

const fmt = new Intl.NumberFormat("sr-RS");
const PRESETS = [500, 1000, 2000, 5000];
/** Boje zrna po konkursima: prvi, drugi, … */
const ROUND_COLORS = ["var(--color-orange)", "var(--color-leaf)", "var(--color-sun)", "var(--color-peri)"];
const delay = (seconds: number) => ({ "--d": `${seconds.toFixed(2)}s` }) as CSSProperties;

/** Broji od `from` do `to` kad se `run` promeni (svakim ulaskom u korak). */
function useCountUp(to: number, run: number, from = 0, ms = 1100) {
  const [value, setValue] = useState(to);
  useEffect(() => {
    if (run < 0) return;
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

/** Jedan korak toka: vidljiv je samo tekući, ostali su van ekrana i nedostupni (inert). */
function Step({
  index,
  current,
  labelledBy,
  className = "",
  children,
}: {
  index: number;
  current: number;
  labelledBy: string;
  className?: string;
  children: ReactNode;
}) {
  const on = index === current;
  return (
    <section
      data-step
      data-on={on ? "" : undefined}
      className={["fl-step", on ? "fl-on" : "", index < current ? "fl-past" : "", className].join(" ")}
      aria-labelledby={labelledBy}
      aria-hidden={!on}
      inert={!on}
    >
      {children}
    </section>
  );
}

/**
 * Naslovna kao čist tok bez skrolovanja: sedam koraka, svaki ceo na ekranu, sa jednom mišlju.
 * Kroz korake vodi diskretna linija tačaka na dnu. Poslednji korak je kontakt (footer).
 */
export function HomeStory({ projects, friends, rounds, openAtBuild, minRsd, maxRsd, deadline, deadlineLabel }: Props) {
  const t = useTranslations("Story");
  const common = useTranslations("Common");
  const foot = useTranslations("Footer");
  const stage = useRef<HTMLDivElement>(null);
  const names = t.raw("nav") as string[];
  const { current, visit, go } = useFlow(names.length, stage);
  useFitSteps(stage);

  const accepting = useCompetitionOpen(openAtBuild);
  // Mapa (biblioteka i pločice) se učitava tek kad se posetilac približi njenom koraku, i onda ostaje.
  const [mapReady, setMapReady] = useState(false);
  if (current >= 2 && !mapReady) setMapReady(true);

  const [amount, setAmount] = useState(1000);
  const [selected, setSelected] = useState<StoryProject | null>(null);
  const closeSheet = useCallback(() => setSelected(null), []);
  const next = () => go(current + 1);

  const doubled = useCountUp(amount * 2, current === 2 ? visit : -1, amount);
  const ideas = useCountUp(projects.length, current === 4 ? visit : -1, 0, 1200);
  const closed = rounds.filter((r) => !r.open);
  const open = rounds.find((r) => r.open);
  // Zrna iskaču jedno za drugim, kroz sve konkurse redom.
  const beadOrder = closed.flatMap((round) => projects.filter((p) => p.competition === round.number).map((p) => p.slug));
  const beadDelay = (slug: string) => 0.3 + beadOrder.indexOf(slug) * 0.06;

  return (
    <div className="story-flow">
      <div ref={stage} className="fl-stage">
        {/* 1 · POČETAK */}
        <Step index={0} current={current} labelledBy="fl-naslov">
          <div className="fl-inner fl-two">
            <div className="fl-txt">
              <p className="fl-live">
                <span aria-hidden="true" className={accepting ? "" : "!animate-none !bg-slate/50"} />
                {accepting ? t("hero.live") : t("hero.closedLive")} · <DaysLeft deadline={deadline} />
              </p>
              <h1 id="fl-naslov" className="fl-h1">
                {t("hero.titleA")} <em>{accepting ? t("hero.titleB") : t("hero.closedTitleB")}</em>
              </h1>
              <p className="fl-lead">{t("hero.lead")}</p>
              <div className="fl-row">
                <button type="button" onClick={next} className="fl-btn fl-dark">
                  {t("hero.cta")} →
                </button>
                <Link href={accepting ? "/konkurs/prijava" : "/projekti"} className="fl-plain">
                  {accepting ? t("hero.apply") : t("hero.closedApply")}
                </Link>
              </div>
            </div>
            <div className="fl-art">
              <Monument label={t("hero.monumentAlt")} className="st-art fl-monument" />
            </div>
          </div>
        </Step>

        {/* 2 · TI DONIRAŠ */}
        <Step index={1} current={current} labelledBy="fl-ti">
          <div className="fl-inner fl-center fl-txt">
            <p className="fl-kicker">{t("give.kicker")}</p>
            <h2 id="fl-ti" className="fl-h2">
              {t("give.title")}
            </h2>
            <p className="fl-amount">
              {fmt.format(amount)} <small>{common("rsd")}</small>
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
              className="fl-range"
            />
            <div className="fl-presets" role="group" aria-label={t("give.amountLabel")}>
              {PRESETS.map((value) => (
                <button key={value} type="button" aria-pressed={amount === value} onClick={() => setAmount(value)}>
                  {fmt.format(value)} {common("rsd")}
                </button>
              ))}
            </div>
          </div>
        </Step>

        {/* 3 · UDVOSTRUČENO */}
        <Step index={2} current={current} labelledBy="fl-dupla">
          <div className="fl-inner fl-center fl-txt">
            <p className="fl-kicker">{t("double.kicker")}</p>
            <h2 id="fl-dupla" className="fl-h2">
              {t("double.titleA")} <em>{t("double.titleB")}</em> {t("double.titleC")}
            </h2>
            <div className="fl-eq" aria-live="polite">
              <span className="fl-eq-a">
                {fmt.format(amount)}
                <small> {common("rsd")}</small>
              </span>
              <span className="fl-eq-x" aria-hidden="true">
                ×2
              </span>
              <span className="fl-eq-b">
                {fmt.format(doubled)}
                <small> {common("rsd")}</small>
              </span>
            </div>
            <div className="fl-row">
              <Link href={`/podrzi?iznos=${amount}`} className="fl-btn fl-dark">
                {t("double.donate", { amount: fmt.format(amount) })} →
              </Link>
            </div>
          </div>
        </Step>

        {/* 4 · IDEJE U GRADU */}
        <Step index={3} current={current} labelledBy="fl-mapa" className="fl-step-map">
          <div className="fl-inner fl-two">
            <div className="fl-txt">
              <p className="fl-kicker">{t("map.kicker")}</p>
              <h2 id="fl-mapa" className="fl-h2">
                {t("map.titleA")} <em>{t("map.titleB")}</em>
              </h2>
              <p className="fl-lead">{t("map.text")}</p>
            </div>
            <div className="fl-art">
              {mapReady ? (
                <ProjectsMap projects={projects} onSelect={setSelected} className="fl-map" />
              ) : (
                <div className="fl-map bg-[#eceee6]" />
              )}
            </div>
          </div>
        </Step>

        {/* 5 · DOSAD: zrna po konkursima */}
        <Step index={4} current={current} labelledBy="fl-dosad">
          <div className="fl-inner fl-center fl-txt">
            <p className="fl-kicker">{t("rounds.kicker")}</p>
            <h2 id="fl-dosad" className="fl-h2">
              <span className="fl-big">{ideas}</span>
              <br />
              {t("rounds.title", { count: projects.length })}
            </h2>
            <div className="fl-rounds">
              {closed.map((round, ri) => {
                const list = projects.filter((p) => p.competition === round.number);
                return (
                  <div key={round.number} className="fl-round">
                    <div className="fl-beads">
                      {list.map((p) => (
                          <button
                            key={p.slug}
                            type="button"
                            className="fl-bead"
                            style={{ ...delay(beadDelay(p.slug)), background: ROUND_COLORS[ri % ROUND_COLORS.length] }}
                            onClick={() => setSelected(p)}
                            aria-label={`${p.number}: ${p.title}`}
                            title={p.title}
                          >
                            {p.number}
                          </button>
                      ))}
                    </div>
                    <p>
                      {common("competition", { number: round.number })}
                      <small>{t("rounds.when", { season: round.season ?? "", count: list.length })}</small>
                    </p>
                  </div>
                );
              })}
              {open && (
                <div className="fl-round">
                  <div className="fl-beads">
                    <button
                      type="button"
                      className="fl-bead fl-bead-open"
                      style={delay(0.5 + beadOrder.length * 0.06)}
                      onClick={() => go(5)}
                      aria-label={t("rounds.apply", { next: projects.length + 1 })}
                    >
                      {projects.length + 1}
                    </button>
                  </div>
                  <p>
                    {common("competition", { number: open.number })}
                    <small>
                      {accepting ? (
                        <>
                          {t("rounds.open")} · <DaysLeft deadline={deadline} />
                        </>
                      ) : (
                        t("rounds.closed")
                      )}
                    </small>
                  </p>
                </div>
              )}
            </div>
          </div>
        </Step>

        {/* 6 · TVOJ RED */}
        <Step index={5} current={current} labelledBy="fl-red">
          <div className="fl-inner fl-center fl-txt">
            <p className="fl-kicker">{t("choose.kicker")}</p>
            <h2 id="fl-red" className="fl-h2">
              {t("choose.titleA")} <em>{t("choose.titleB")}</em>
            </h2>
            <div className="fl-choices">
              <article className="fl-choice bg-sun">
                <h3>{t("choose.ideaTitle")}</h3>
                {accepting ? (
                  <>
                    <p>{t("choose.ideaText", { min: fmt.format(minRsd), max: fmt.format(maxRsd), date: deadlineLabel })}</p>
                    <Link href="/konkurs/prijava" className="fl-btn fl-dark">
                      {t("choose.apply")} →
                    </Link>
                  </>
                ) : (
                  <>
                    <p>{t("choose.closedText")}</p>
                    <a href={ORG.instagram} target="_blank" rel="noopener" className="fl-btn fl-dark">
                      {t("choose.closedCta")} ↗
                    </a>
                  </>
                )}
              </article>
              <article className="fl-choice bg-peri">
                <h3>{t("choose.giveTitle")}</h3>
                <p>{t("choose.giveText")}</p>
                <Link href={`/podrzi?iznos=${amount}`} className="fl-btn bg-sun">
                  {t("choose.donate")} →
                </Link>
              </article>
            </div>
          </div>
        </Step>

        {/* 7 · KONTAKT (footer naslovne) */}
        <Step index={6} current={current} labelledBy="fl-kontakt" className="fl-foot">
          <div className="fl-inner">
            <div className="fl-foot-grid fl-txt">
              <div>
                <p className="fl-hand">{foot("kicker")}</p>
                <a id="fl-kontakt" href={`mailto:${ORG.email}`} className="fl-mail">
                  {ORG.email}
                </a>
                <ul className="fl-social">
                  <li><a href={ORG.instagram} target="_blank" rel="noopener">Instagram</a></li>
                  <li><a href={ORG.facebook} target="_blank" rel="noopener">Facebook</a></li>
                  <li><a href={ORG.linkedin} target="_blank" rel="noopener">LinkedIn</a></li>
                </ul>
              </div>
              <section aria-labelledby="fl-prijatelji" className="fl-friends">
                <h2 id="fl-prijatelji">{foot("friends")}</h2>
                <ul>
                  {friends.map((friend) => (
                    <li key={friend.name} title={friend.role}>
                      {friend.href ? (
                        <a href={friend.href} target="_blank" rel="noopener">
                          {friend.name}
                        </a>
                      ) : (
                        friend.name
                      )}
                    </li>
                  ))}
                </ul>
              </section>
            </div>
            <p className="fl-legal" suppressHydrationWarning>
              {foot("copyright", { year: new Date().getFullYear() })} · {foot("illustration")}
            </p>
          </div>
          {/* Potpis autora: skroz na dnu, odvojen od ostatka */}
          <p className="fl-credit">
            <AuthorCredit label={foot("madeBy")} name={foot("author")} linkLabel={foot("authorLink")} />
          </p>
        </Step>
      </div>

      {/* Diskretna linija tačaka */}
      <nav className="fl-dots" aria-label={t("line")}>
        <span className="fl-count" aria-hidden="true">
          {String(current + 1).padStart(2, "0")} / {String(names.length).padStart(2, "0")}
        </span>
        <div className="fl-track" style={{ "--p": current / (names.length - 1) } as CSSProperties}>
          <span className="fl-fill" aria-hidden="true" />
          {names.map((name, i) => (
            <button
              key={name}
              type="button"
              onClick={() => go(i)}
              className={["fl-dot", i < current ? "fl-done" : "", i === current ? "fl-cur" : ""].join(" ")}
              aria-current={i === current ? "step" : undefined}
              aria-label={t("step", { number: i + 1, name })}
            >
              <i />
              <span>{name}</span>
            </button>
          ))}
        </div>
      </nav>

      <ProjectSheet project={selected} onClose={closeSheet} />
    </div>
  );
}
