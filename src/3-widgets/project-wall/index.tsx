"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";

import { ProjectCard } from "@/src/4-features/project-card";
import type { ProjectSummary } from "@/src/5-entities/project";

type Item = { project: ProjectSummary; index: number };

/**
 * Svi projekti, po konkursima (najnoviji prvi). Pravilna mreža: 3 kolone na računaru, 2 na
 * tabletu, jedan ispod drugog na telefonu; sve kartice iste veličine, u okviru.
 */
export function ProjectWall({ items }: { items: Item[] }) {
  const t = useTranslations("Projekti");
  const common = useTranslations("Common");
  const [filter, setFilter] = useState(0);

  // Dugme za svaki konkurs koji ima bar jedan projekat; novi konkurs se pojavi sam.
  // Najnoviji konkurs prvi, i u filteru i u listi.
  const competitions = [...new Set(items.map((i) => i.project.competition))].sort((a, b) => b - a);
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
        {/* Filter tek kad ima bar dva konkursa; sa jednim bi „Svi“ i „1. konkurs“ bili isto. */}
        {competitions.length > 1 && (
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
        )}
      </div>

      <div className="flex flex-col gap-16 pb-6 lg:gap-24">
        {competitions
          .filter((number) => filter === 0 || filter === number)
          .map((number) => {
            const group = items.filter((item) => item.project.competition === number);
            return (
              <section key={number} aria-labelledby={`konkurs-${number}`}>
                <div className="mb-8 flex items-baseline gap-4 border-t border-indigo/15 pt-6 lg:mb-10 lg:pt-7">
                  <h2 id={`konkurs-${number}`} className="m-0 font-alt text-[20px] leading-tight font-extrabold lg:text-[24px]">
                    {common("competition", { number })}
                  </h2>
                  <span className="font-cond text-[11px] tracking-[0.14em] text-peri-ink uppercase lg:text-[12px]">
                    {t("count", { count: group.length })}
                  </span>
                </div>
                <ul className="m-0 grid list-none grid-cols-1 gap-x-6 gap-y-8 p-0 sm:grid-cols-2 lg:grid-cols-3 lg:gap-y-10">
                  {group.map((item) => (
                    <li key={item.project.slug}>
                      <ProjectCard project={item.project} number={String(item.index + 1).padStart(2, "0")} />
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}
      </div>
    </>
  );
}
