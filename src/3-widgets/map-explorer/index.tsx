"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";

import { Link } from "@/src/i18n/navigation";
import { ProjectsMap, type StoryProject } from "@/src/3-widgets/home-story";
import { ArtImage } from "@/src/6-shared/ui/art-image";

export type MapProject = StoryProject & { photoMobile: string | null };

/**
 * Stranica sa mapom preko celog ekrana: panel sa filterom po konkursu gore levo,
 * a klik na tačku otvara karticu projekta (dole desno na računaru, traka pri dnu na telefonu).
 */
export function MapExplorer({ projects }: { projects: MapProject[] }) {
  const t = useTranslations("Mapa");
  const common = useTranslations("Common");
  const [filter, setFilter] = useState(0);
  const [selected, setSelected] = useState<MapProject | null>(null);

  const competitions = [...new Set(projects.map((p) => p.competition))].sort((a, b) => a - b);
  const visible = projects.filter((p) => filter === 0 || p.competition === filter);
  const options = [{ value: 0, label: t("all") }, ...competitions.map((number) => ({ value: number, label: common("competition", { number }) }))];

  return (
    <div className="map-page relative h-[calc(100svh-76px)] min-h-[480px] overflow-hidden bg-[#eceee6]">
      {/* Nova mapa za svaki filter: uklopi u kadar samo projekte koji se vide. */}
      <ProjectsMap
        key={filter}
        projects={visible}
        cooperative={false}
        fitPadding={(width) =>
          width >= 640
            ? { top: 80, right: 420, bottom: 80, left: 380 }
            : { top: 150, right: 30, bottom: 150, left: 30 }
        }
        onSelect={(project) => setSelected(projects.find((p) => p.slug === project.slug) ?? null)}
        className="absolute inset-0 h-full w-full"
      />

      <div className="absolute top-3 left-3 flex max-w-[calc(100%-72px)] flex-col gap-1 bg-cream px-4 py-3 shadow-[0_4px_20px_rgba(36,22,110,0.1)] sm:top-6 sm:left-8 sm:w-[300px] sm:gap-2.5 sm:p-6">
        <p className="ui-kicker !m-0 !text-[11px] sm:!text-[12px]">{t("kicker")}</p>
        <h1 className="m-0 font-alt text-[17px] leading-tight font-extrabold sm:text-[24px]">{t("title")}</h1>
        <p className="m-0 hidden font-hand text-[22px] leading-none text-peri-ink sm:block">{t("hint")}</p>
        <div role="group" aria-label={t("filterLabel")} className="flex flex-wrap gap-x-4 sm:mt-1 sm:border-t sm:border-indigo/10">
          {options.map((option) => (
            <button
              key={option.value}
              type="button"
              aria-pressed={filter === option.value}
              onClick={() => {
                setFilter(option.value);
                setSelected(null);
              }}
              className={[
                "min-h-10 cursor-pointer border-b-2 bg-transparent px-0 pt-2.5 pb-0.5 text-[13px] font-semibold",
                filter === option.value ? "border-indigo text-indigo" : "border-transparent text-slate hover:text-indigo",
              ].join(" ")}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      {selected && (
        <div className="absolute inset-x-3 bottom-3 bg-cream shadow-[0_4px_20px_rgba(36,22,110,0.15)] sm:inset-x-auto sm:right-8 sm:bottom-8 sm:w-[360px]">
          <button
            type="button"
            onClick={() => setSelected(null)}
            aria-label={t("close")}
            className="absolute top-1.5 right-1.5 z-10 grid h-10 w-10 cursor-pointer place-items-center bg-cream/90 text-indigo"
          >
            <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.75">
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
          <Link href={`/projekti/${selected.slug}`} className="group flex gap-3 p-2.5 text-indigo no-underline sm:flex-col sm:gap-0 sm:p-0">
            <span className={`relative block aspect-[3/4] w-[84px] shrink-0 overflow-hidden sm:aspect-[3/2] sm:w-full ${selected.color}`}>
              {(selected.photo || selected.photoMobile) && (
                <ArtImage
                  desktop={selected.photo ? { url: selected.photo } : null}
                  mobile={selected.photoMobile ? { url: selected.photoMobile } : null}
                  breakpoint={640}
                  alt=""
                  sizes={{ desktop: "360px", mobile: "84px" }}
                />
              )}
            </span>
            <span className="flex flex-col justify-center gap-1.5 pr-10 sm:px-5 sm:pt-4 sm:pb-5">
              <span className="font-cond text-[11px] tracking-[0.14em] text-peri-ink uppercase">
                {selected.number} · {selected.place}
              </span>
              <span className="font-alt text-[15px] leading-snug font-extrabold sm:text-[17px]">{selected.title}</span>
              <span className="text-[13px] font-semibold text-slate group-hover:text-indigo">{t("read")} →</span>
            </span>
          </Link>
        </div>
      )}
    </div>
  );
}
