"use client";

import Image from "next/image";
import { useTranslations } from "next-intl";
import { useEffect, useRef } from "react";

import { Link } from "@/src/i18n/navigation";
import { buttonClass } from "@/src/6-shared/ui/button";

import type { StoryProject } from "../model/types";

type Props = { project: StoryProject | null; onClose: () => void };

/** Kartica projekta sa fotografijom i kratkim opisom: na telefonu se izvlači odozdo, na većem ekranu je u sredini. */
export function ProjectSheet({ project, onClose }: Props) {
  const t = useTranslations("Story.map");
  const common = useTranslations("Common");
  const closeRef = useRef<HTMLButtonElement>(null);
  const lastFocus = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!project) return;
    lastFocus.current = document.activeElement as HTMLElement | null;
    closeRef.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    // Dok je kartica otvorena, stranica ispod se ne pomera.
    document.documentElement.classList.add("story-lock");
    return () => {
      document.documentElement.classList.remove("story-lock");
      window.removeEventListener("keydown", onKey);
      lastFocus.current?.focus({ preventScroll: true });
    };
  }, [project, onClose]);

  return (
    <div
      className={["st-sheet fixed inset-0 z-[70] grid bg-indigo/55 sm:place-items-center sm:p-6", project ? "st-sheet-open" : ""].join(" ")}
      aria-hidden={!project}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      {project && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="projekat-naslov"
          className="st-sheet-box relative mt-auto max-h-[88svh] w-full overflow-y-auto rounded-t-[28px] bg-cream sm:mt-0 sm:max-w-[460px] sm:rounded-[28px]"
        >
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label={t("close")}
            className="absolute top-3 right-3 z-10 grid h-11 w-11 place-items-center rounded-full bg-cream text-[26px] leading-none shadow-[0_4px_14px_rgba(36,22,110,0.25)]"
          >
            ×
          </button>
          <div className={`relative grid aspect-[16/11] w-full place-items-center overflow-hidden ${project.color}`}>
            {project.photo ? (
              <Image src={project.photo} alt="" fill sizes="(min-width: 640px) 460px, 100vw" className="object-cover" />
            ) : (
              <span className="cond text-[96px] text-indigo/90" aria-hidden="true">
                {project.number}
              </span>
            )}
            <span className="absolute bottom-3 left-4 bg-cream px-2 py-1 font-alt text-[12px] font-extrabold">
              {common("competition", { number: project.competition })}
            </span>
          </div>
          <div className="px-6 pt-5 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
            <h3 id="projekat-naslov" className="m-0 font-hand text-[32px] leading-[1.05] font-normal">
              {project.title}
            </h3>
            <p className="m-0 mt-1.5 text-[14px] font-semibold text-indigo-700">
              {project.place} · {project.area}
            </p>
            <p className="m-0 mt-3 text-[16px] leading-[1.5]">{project.summary}</p>
            <div className="mt-5 flex flex-wrap gap-2.5">
              <Link href={`/projekti/${project.slug}`} className={buttonClass("dark", "min-h-12 px-6 text-[16px]")}>
                {t("read")} →
              </Link>
              {project.position && (
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${project.position.lat},${project.position.lng}`}
                  target="_blank"
                  rel="noopener"
                  className={buttonClass("outline", "min-h-12 px-5 text-[15px]")}
                >
                  {t("openMaps")}
                </a>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
