"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";

import { ProjectCard } from "@/src/4-features/project-card";
import type { ProjectSummary } from "@/src/5-entities/project";

type Item = { project: ProjectSummary; index: number; photo: string | null };

/** Svi projekti sa filterom po konkursu. */
export function ProjectWall({ items }: { items: Item[] }) {
  const t = useTranslations("Projekti");
  const common = useTranslations("Common");
  const [filter, setFilter] = useState(0);

  const visible = items.filter((item) => filter === 0 || item.project.competition === filter);
  // Dugme za svaki konkurs koji ima bar jedan projekat; novi konkurs se pojavi sam.
  const competitions = [...new Set(items.map((i) => i.project.competition))].sort((a, b) => a - b);
  const options: { value: number; label: string; count: number }[] = [
    { value: 0, label: t("all"), count: items.length },
    ...competitions.map((number) => ({
      value: number,
      label: common("competition", { number }),
      count: items.filter((i) => i.project.competition === number).length,
    })),
  ];

  return (
    <>
      <div role="group" aria-label={t("filterLabel")} className="mb-10 flex flex-wrap gap-2">
        {options.map((option) => (
          <button
            key={option.value}
            type="button"
            aria-pressed={filter === option.value}
            onClick={() => setFilter(option.value)}
            className="ui-pill gap-2"
          >
            {option.label}
            <span className="opacity-60">{option.count}</span>
          </button>
        ))}
      </div>
      <ul className="m-0 grid list-none grid-cols-2 gap-x-4 gap-y-9 p-0 sm:gap-x-6 lg:grid-cols-3 xl:grid-cols-4">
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
