"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";

import { ProjectCard } from "@/src/4-features/project-card";
import type { ProjectSummary } from "@/src/5-entities/project";

type Item = { project: ProjectSummary; index: number };

/**
 * Raspored na računaru (12 kolona), ponavlja se na svakih 7 projekata:
 * 7+5 · cela širina · 5+7 · 6+6. Klase su pune (ne sklapaju se), da ih Tailwind nađe.
 */
const PATTERN = [
  { col: "lg:col-span-7", aspect: "lg:aspect-[3/2]", sizes: "56vw", row: "pair" },
  { col: "lg:col-span-5", aspect: "lg:aspect-[4/3]", sizes: "40vw", row: "second" },
  { col: "lg:col-span-12", aspect: "lg:aspect-[21/9]", sizes: "96vw", row: "full" },
  { col: "lg:col-span-5", aspect: "lg:aspect-[4/3]", sizes: "40vw", row: "pair" },
  { col: "lg:col-span-7", aspect: "lg:aspect-[3/2]", sizes: "56vw", row: "second" },
  { col: "lg:col-span-6", aspect: "lg:aspect-[3/2]", sizes: "48vw", row: "pair" },
  { col: "lg:col-span-6", aspect: "lg:aspect-[3/2]", sizes: "48vw", row: "second" },
] as const;

const FULL = PATTERN[2];

/** Svi projekti sa filterom po konkursu: velike fotografije, diskretni natpisi. */
export function ProjectWall({ items }: { items: Item[] }) {
  const t = useTranslations("Projekti");
  const common = useTranslations("Common");
  const [filter, setFilter] = useState(0);

  const visible = items.filter((item) => filter === 0 || item.project.competition === filter);
  // Dugme za svaki konkurs koji ima bar jedan projekat; novi konkurs se pojavi sam.
  const competitions = [...new Set(items.map((i) => i.project.competition))].sort((a, b) => a - b);
  const options = [{ value: 0, label: t("all") }, ...competitions.map((number) => ({ value: number, label: common("competition", { number }) }))];

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-5 pt-10 pb-8 lg:pt-14">
        <div>
          <p className="ui-kicker !mb-2 !text-[12px] lg:!text-[13px]">
            {t("count", { count: items.length })} · {t("competitions", { count: competitions.length })}
          </p>
          <h1 className="m-0 font-alt text-[24px] leading-tight font-extrabold lg:text-[28px]">{t("title")}</h1>
        </div>
        <div role="group" aria-label={t("filterLabel")} className="flex flex-wrap gap-x-6 gap-y-1">
          {options.map((option) => (
            <button
              key={option.value}
              type="button"
              aria-pressed={filter === option.value}
              onClick={() => setFilter(option.value)}
              className={[
                "min-h-11 cursor-pointer border-b-2 bg-transparent px-0 pt-3 pb-0.5 text-[14px] font-semibold",
                filter === option.value ? "border-indigo text-indigo" : "border-transparent text-slate hover:text-indigo",
              ].join(" ")}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      <ul className="m-0 grid list-none grid-cols-2 items-start gap-x-2.5 gap-y-7 p-0 lg:grid-cols-12 lg:items-end lg:gap-x-4 lg:gap-y-14">
        {visible.map((item, position) => {
          let slot: (typeof PATTERN)[number] = PATTERN[position % PATTERN.length];
          // Poslednji projekat bez para ide preko cele širine, da red ne ostane poluprazan.
          if (slot.row === "pair" && position === visible.length - 1) slot = FULL;
          return (
            <li key={item.project.slug} className={`${slot.col} ${position % 2 === 1 ? "mt-12 lg:mt-0" : ""}`}>
              <ProjectCard
                project={item.project}
                number={String(item.index + 1).padStart(2, "0")}
                competitionLabel={common("competition", { number: item.project.competition })}
                desktopAspect={slot.aspect}
                desktopSizes={slot.sizes}
              />
            </li>
          );
        })}
      </ul>
    </>
  );
}
