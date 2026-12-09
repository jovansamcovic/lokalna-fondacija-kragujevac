"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";

import { ProjectCard } from "@/src/4-features/project-card";
import type { Project } from "@/src/5-entities/project";

type Item = { project: Project; index: number; photo: string | null };

/** Zid polaroida sa filterom po konkursu. */
export function ProjectWall({ items }: { items: Item[] }) {
  const t = useTranslations("Projekti");
  const common = useTranslations("Common");
  const [filter, setFilter] = useState<0 | 1 | 2>(0);

  const visible = items.filter((item) => filter === 0 || item.project.competition === filter);
  const options: { value: 0 | 1 | 2; label: string }[] = [
    { value: 0, label: `${t("all")} · ${items.length}` },
    { value: 1, label: common("competition", { number: 1 }) },
    { value: 2, label: common("competition", { number: 2 }) },
  ];

  return (
    <>
      <div role="group" aria-label={t("filterLabel")} className="mb-14 flex flex-wrap gap-2">
        {options.map((option) => (
          <button
            key={option.value}
            type="button"
            aria-pressed={filter === option.value}
            onClick={() => setFilter(option.value)}
            className={[
              "min-h-11 rounded-full border-2 border-indigo px-5 text-[15px] font-bold",
              filter === option.value ? "bg-indigo text-cream" : "bg-transparent text-indigo hover:bg-cream",
            ].join(" ")}
          >
            {option.label}
          </button>
        ))}
      </div>
      <ul className="m-0 grid list-none grid-cols-2 gap-x-4 gap-y-8 p-0 sm:gap-x-9 sm:gap-y-12 lg:grid-cols-4">
        {visible.map((item) => (
          <li key={item.project.slug}>
            <ProjectCard
              project={item.project}
              index={item.index}
              photo={item.photo}
              competitionLabel={common("competition", { number: item.project.competition })}
              headingLevel="h2"
            />
          </li>
        ))}
      </ul>
    </>
  );
}
