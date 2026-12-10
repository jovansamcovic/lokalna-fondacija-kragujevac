"use client";

import { useTranslations } from "next-intl";
import { useState, type CSSProperties, type KeyboardEvent } from "react";

import { useRouter } from "@/src/i18n/navigation";

import type { StoryProject, StoryRound } from "../model/types";

type Props = {
  projects: StoryProject[];
  rounds: StoryRound[];
  /** Broj u sredini (broji se kad segment uđe na ekran). */
  count: number;
  onSelect: (project: StoryProject) => void;
};

const C = 200;
const R = 158;
const ROUND_COLORS = ["var(--color-orange)", "var(--color-leaf)", "var(--color-sun)", "var(--color-peri)"];

const point = (deg: number, r = R) => {
  const a = (deg * Math.PI) / 180;
  return [C + r * Math.cos(a), C + r * Math.sin(a)] as const;
};
const arcPath = (a0: number, a1: number) => {
  const [x0, y0] = point(a0);
  const [x1, y1] = point(a1);
  return `M${x0.toFixed(1)} ${y0.toFixed(1)} A${R} ${R} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${x1.toFixed(1)} ${y1.toFixed(1)}`;
};
const delay = (s: number) => ({ "--d": `${s.toFixed(2)}s` }) as CSSProperties;

/**
 * Krug solidarnosti kao ogrlica: svako zrno je jedan podržani projekat, lukovi su završeni
 * konkursi, a otvoreni deo kruga ima prazno zrno za sledeću ideju (tekući konkurs).
 */
export function SolidarityCircle({ projects, rounds, count, onSelect }: Props) {
  const t = useTranslations("Story.rounds");
  const common = useTranslations("Common");
  const router = useRouter();
  const [hovered, setHovered] = useState<StoryProject | null>(null);

  const closed = rounds.filter((r) => !r.open);
  const nextNumber = projects.length + 1;
  // Mesta na krugu: zrna svakog završenog konkursa, razmak posle svakog, pa 3 mesta za otvoreni deo.
  const slots = projects.length + closed.length + 3;
  const step = 360 / slots;
  const angle = (slot: number) => -90 + slot * step;

  let slot = 0;
  let time = 0.2;
  const arcs: { d: string; color: string; delay: number }[] = [];
  const beads: { project: StoryProject; x: number; y: number; color: string; delay: number }[] = [];
  closed.forEach((round, ri) => {
    const list = projects.filter((p) => p.competition === round.number);
    const color = ROUND_COLORS[ri % ROUND_COLORS.length];
    if (list.length === 0) return;
    arcs.push({ d: arcPath(angle(slot) - step * 0.42, angle(slot + list.length - 1) + step * 0.42), color, delay: time });
    list.forEach((project, i) => {
      const [x, y] = point(angle(slot));
      beads.push({ project, x, y, color, delay: time + 0.15 + i * 0.09 });
      slot++;
    });
    time += 0.25 + list.length * 0.09;
    slot++;
  });
  const openArc = arcPath(angle(slot) - step * 0.42, angle(slots - 1) + step * 0.42);
  const [nx, ny] = point(angle(slot + 1));

  const onBeadKey = (e: KeyboardEvent, action: () => void) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      action();
    }
  };

  return (
    <figure className="st-circle m-0">
      <svg viewBox="0 0 400 400" role="group" aria-label={t("aria", { count: projects.length })}>
        <circle cx={C} cy={C} r={R} fill="none" stroke="rgba(36,22,110,0.07)" strokeWidth="30" />
        {arcs.map((arc) => (
          <path key={arc.d} className="st-c-arc" pathLength={1} d={arc.d} stroke={arc.color} style={delay(arc.delay)} />
        ))}
        <path className="st-c-open" d={openArc} style={delay(time)} />

        {beads.map(({ project, x, y, color, delay: d }) => (
          <g
            key={project.slug}
            className="st-c-bead"
            role="button"
            tabIndex={0}
            aria-label={`${project.number}: ${project.title}`}
            style={delay(d)}
            onClick={() => onSelect(project)}
            onKeyDown={(e) => onBeadKey(e, () => onSelect(project))}
            onMouseEnter={() => setHovered(project)}
            onMouseLeave={() => setHovered(null)}
            onFocus={() => setHovered(project)}
            onBlur={() => setHovered(null)}
          >
            <circle cx={x} cy={y} r="17" fill={color} />
            <text x={x} y={y + 5.5} textAnchor="middle">
              {project.number}
            </text>
          </g>
        ))}

        <g
          className="st-c-next"
          role="link"
          tabIndex={0}
          aria-label={t("apply", { next: nextNumber })}
          style={delay(time + 0.2)}
          onClick={() => router.push("/konkurs")}
          onKeyDown={(e) => onBeadKey(e, () => router.push("/konkurs"))}
        >
          <circle className="st-c-halo" cx={nx} cy={ny} r="19" />
          <circle className="st-c-dot" cx={nx} cy={ny} r="19" />
          <text x={nx} y={ny + 7.5} textAnchor="middle">
            {nextNumber}
          </text>
        </g>

        <g className="st-c-mid" aria-hidden="true">
          <text className="st-c-num" x={C} y={C + 22} textAnchor="middle">
            {count}
          </text>
          <text className="st-c-lbl" x={C} y={C + 52} textAnchor="middle">
            {t("center")}
          </text>
          <text className="st-c-hand" x={C} y={C + 86} textAnchor="middle">
            {t("hand", { next: nextNumber })}
          </text>
        </g>
      </svg>
      <figcaption className="st-c-pick" aria-live="polite">
        {hovered ? (
          <>
            <b>{hovered.title}</b>
            <span>
              {hovered.number} · {common("competition", { number: hovered.competition })} · {t("read")} →
            </span>
          </>
        ) : (
          <span>{t("hint")}</span>
        )}
      </figcaption>
    </figure>
  );
}
