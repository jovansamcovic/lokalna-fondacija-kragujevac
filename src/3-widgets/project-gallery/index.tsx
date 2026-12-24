"use client";

import Image from "next/image";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import type { ProjectPhoto } from "@/src/5-entities/project";

import { layoutGallery } from "./lib/layout";

type Props = { photos: ProjectPhoto[]; title: string };

/**
 * Galerija na dnu stranice projekta: uspravne i položene fotografije izmešane kao u časopisu.
 * Klik otvara slajder preko celog ekrana (strelice, Esc, prevlačenje prstom).
 */
export function ProjectGallery({ photos, title }: Props) {
  const t = useTranslations("Gallery");
  const { rows, order } = useMemo(() => layoutGallery(photos), [photos]);
  const [open, setOpen] = useState<number | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const returnFocus = useRef<HTMLElement | null>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const touchX = useRef<number | null>(null);

  const count = order.length;
  const go = useCallback((step: number) => setOpen((i) => (i === null ? i : (i + step + count) % count)), [count]);
  const close = useCallback(() => setOpen(null), []);

  useEffect(() => {
    if (open === null) return;
    const html = document.documentElement;
    const previous = html.style.overflow;
    html.style.overflow = "hidden";
    closeRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
      if (event.key === "ArrowRight") go(1);
      if (event.key === "ArrowLeft") go(-1);
      // Tab kruži samo kroz dugmad slajdera, ne kroz stranicu ispod.
      if (event.key === "Tab") {
        const buttons = [...(dialogRef.current?.querySelectorAll<HTMLElement>("button") ?? [])].filter((el) => el.offsetParent !== null);
        if (buttons.length === 0) return;
        const at = buttons.indexOf(document.activeElement as HTMLElement);
        event.preventDefault();
        buttons[(at + (event.shiftKey ? -1 : 1) + buttons.length) % buttons.length].focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      html.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, go, close]);

  useEffect(() => {
    if (open === null) returnFocus.current?.focus();
  }, [open]);

  if (count === 0) return null;
  const current = open === null ? null : order[open];

  return (
    <>
      <section aria-label={t("label")} className="flex flex-col gap-2 px-2 pb-[clamp(72px,10vw,140px)] lg:gap-4 lg:px-8">
        {rows.map((row, r) => (
          <div key={r} className={`grid grid-cols-6 gap-2 lg:grid-cols-12 lg:gap-4 ${row.cls}`}>
            {row.items.map((item) => (
              <button
                key={item.index}
                type="button"
                onClick={(event) => {
                  returnFocus.current = event.currentTarget;
                  setOpen(item.index);
                }}
                aria-label={t("open", { number: item.index + 1, count })}
                className={`pj-reveal relative block w-full cursor-zoom-in overflow-hidden bg-fog p-0 ${item.aspect} ${item.cls}`}
              >
                <Image
                  src={item.photo.url}
                  alt={item.photo.alt || ""}
                  fill
                  sizes={item.sizes}
                  className="object-cover transition-transform duration-700 ease-out hover:scale-[1.03]"
                />
              </button>
            ))}
          </div>
        ))}
      </section>

      {current && open !== null && (
        <div
          ref={dialogRef}
          role="dialog"
          aria-modal="true"
          aria-label={t("dialog", { title })}
          className="fixed inset-0 z-[100] bg-[#0f0f12] text-white"
          onTouchStart={(event) => {
            touchX.current = event.touches[0].clientX;
          }}
          onTouchEnd={(event) => {
            if (touchX.current === null) return;
            const dx = event.changedTouches[0].clientX - touchX.current;
            if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
            touchX.current = null;
          }}
        >
          <div className="absolute inset-x-0 top-0 z-10 flex h-16 items-center justify-between px-4 text-[13px] lg:px-8">
            <span className="font-cond tracking-[0.12em] tabular-nums opacity-85">
              {open + 1} / {count}
            </span>
            <span className="hidden font-semibold opacity-70 sm:block">{title}</span>
            <button
              ref={closeRef}
              type="button"
              onClick={close}
              aria-label={t("close")}
              className="grid h-11 w-11 cursor-pointer place-items-center bg-transparent text-white"
            >
              <svg aria-hidden="true" viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.5">
                <path d="M5 5l14 14M19 5L5 19" />
              </svg>
            </button>
          </div>

          <div className="absolute inset-x-0 top-16 bottom-14 lg:inset-x-24">
            <Image key={current.url} src={current.url} alt={current.alt || ""} fill sizes="100vw" className="object-contain" />
          </div>

          {count > 1 && (
            <>
              <button
                type="button"
                onClick={() => go(-1)}
                aria-label={t("prev")}
                className="absolute top-1/2 left-2 z-10 hidden h-14 w-14 -translate-y-1/2 cursor-pointer place-items-center bg-transparent text-white opacity-70 hover:opacity-100 lg:grid"
              >
                <svg aria-hidden="true" viewBox="0 0 24 24" className="h-8 w-8" fill="none" stroke="currentColor" strokeWidth="1.25">
                  <path d="M15 5l-7 7 7 7" />
                </svg>
              </button>
              <button
                type="button"
                onClick={() => go(1)}
                aria-label={t("next")}
                className="absolute top-1/2 right-2 z-10 hidden h-14 w-14 -translate-y-1/2 cursor-pointer place-items-center bg-transparent text-white opacity-70 hover:opacity-100 lg:grid"
              >
                <svg aria-hidden="true" viewBox="0 0 24 24" className="h-8 w-8" fill="none" stroke="currentColor" strokeWidth="1.25">
                  <path d="M9 5l7 7-7 7" />
                </svg>
              </button>
              <div className="absolute bottom-6 left-1/2 flex -translate-x-1/2 gap-1.5" aria-hidden="true">
                {order.map((photo, i) => (
                  <span key={photo.url + i} className={`h-0.5 w-6 ${i === open ? "bg-white" : "bg-white/25"}`} />
                ))}
              </div>
            </>
          )}
        </div>
      )}
    </>
  );
}
