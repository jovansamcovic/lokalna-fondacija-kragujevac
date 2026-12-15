import type { Ref } from "react";

import { CURRENT_COMPETITION } from "@/src/5-entities/competition";
import { DaysLeft } from "@/src/6-shared/ui/countdown";

type Props = {
  tx: (text: string) => string;
  headingId: string;
  headingRef: Ref<HTMLHeadingElement>;
  hasDraft: boolean;
  onStart: () => void;
  onResume: () => void;
};

/** Ikonice uslova (24×24, linija). */
const ICONS = {
  team: "M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM17 11.5a2.4 2.4 0 1 0 0-4.8 2.4 2.4 0 0 0 0 4.8zM3.5 19c.6-3.2 2.8-5 5.5-5s4.9 1.8 5.5 5M14.5 14.6c.8-.4 1.6-.6 2.5-.6 2.2 0 3.8 1.4 4.3 4",
  adult: "M3 5h18v14H3zM9 13.4a2.4 2.4 0 1 0 0-4.8 2.4 2.4 0 0 0 0 4.8zM5.5 17c.5-1.8 1.9-2.8 3.5-2.8s3 1 3.5 2.8M15 10h3.5M15 13.5h3.5",
  money: "M12 9.8c3.9 0 7-1.3 7-2.8s-3.1-2.8-7-2.8S5 5.5 5 7s3.1 2.8 7 2.8zM5 7v5c0 1.5 3.1 2.8 7 2.8s7-1.3 7-2.8V7M5 12v5c0 1.5 3.1 2.8 7 2.8s7-1.3 7-2.8v-5",
  time: "M12 20.5a8.5 8.5 0 1 0 0-17 8.5 8.5 0 0 0 0 17zM12 7.5V12l3 2",
} as const;

/** Uslovi kao šarene „nalepnice“ u bojama sajta (etiketa kao na plakatima fondacije). */
const STICKERS = [
  { bg: "bg-sun", tag: "ЕКИПА", big: "3+", text: "особе у тиму, или удружење", icon: ICONS.team, rotate: "-rotate-2" },
  { bg: "bg-peri", tag: "ОДРАСЛИ", big: "18+", text: "бар један члан тима", icon: ICONS.adult, rotate: "rotate-[1.5deg]" },
  { bg: "bg-leaf", tag: "НОВАЦ", big: "50–110", text: "хиљада динара за идеју", icon: ICONS.money, rotate: "rotate-[1.2deg]" },
  { bg: "bg-orange", tag: "ВРЕМЕ", big: "~8", text: "минута, може и из више пута", icon: ICONS.time, rotate: "-rotate-[1.6deg]" },
] as const;

/** Prvi ekran prijave: kratak naslov, uslovi kao nalepnice, dugme. */
export function ApplicationIntro({ tx, headingId, headingRef, hasDraft, onStart, onResume }: Props) {
  return (
    <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-[1fr_1.05fr] lg:gap-16">
      <div className="flex flex-col gap-4">
        <p className="m-0 inline-flex flex-wrap items-center gap-x-2 text-[14px] font-bold text-indigo-700">
          <span className="h-2 w-2 animate-pulse rounded-full bg-[#4f9a5a]" aria-hidden="true" />
          {tx(`Конкурс 0${CURRENT_COMPETITION.number} је отворен ·`)} <DaysLeft deadline={CURRENT_COMPETITION.deadline} />
        </p>
        <h1
          id={headingId}
          ref={headingRef}
          tabIndex={-1}
          className="m-0 font-alt text-[clamp(30px,3.6vw,48px)] leading-[1.08] font-extrabold tracking-[-0.025em] text-balance outline-none"
        >
          {tx("Имаш идеју за свој крај?")} <em className="text-peri-ink not-italic">{tx("Пријави је.")}</em>
        </h1>
        <p className="m-0 max-w-[32em] text-[clamp(15px,1.4vw,18px)] leading-[1.55] font-medium text-indigo-700">
          {tx("18 кратких питања, као квиз. На крају провериш одговоре и шаљеш пријаву фондацији једним кликом.")}
        </p>
        <div className="mt-2 hidden flex-wrap items-center gap-x-6 gap-y-3 lg:flex">
          <StartButtons tx={tx} hasDraft={hasDraft} onStart={onStart} onResume={onResume} />
        </div>
      </div>

      <div className="flex flex-col gap-3">
        <p className="m-0 font-cond text-[13px] font-medium tracking-[0.14em] text-peri-ink uppercase">{tx("Пре почетка, треба вам")}</p>
        <ul className="m-0 grid list-none grid-cols-2 gap-3 p-0.5 sm:gap-4">
          {STICKERS.map((sticker) => (
            <li
              key={sticker.tag}
              className={`${sticker.bg} ${sticker.rotate} flex min-h-[124px] flex-col gap-2 p-3 shadow-[0_14px_22px_-18px_rgba(36,22,110,0.55)] sm:min-h-[170px] sm:p-5`}
            >
              <div className="flex items-start justify-between">
                <span className="bg-[#fffdf6] px-2 py-1 text-[11px] font-extrabold tracking-[0.06em]">{tx(sticker.tag)}</span>
                <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d={sticker.icon} />
                </svg>
              </div>
              <span className="mt-auto font-cond text-[clamp(38px,4.4vw,60px)] leading-[0.95] font-bold">{sticker.big}</span>
              <span className="text-[12.5px] leading-[1.3] font-bold sm:text-[15px]">{tx(sticker.text)}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="flex flex-wrap items-center gap-x-6 gap-y-3 lg:hidden">
        <StartButtons tx={tx} hasDraft={hasDraft} onStart={onStart} onResume={onResume} />
      </div>
    </div>
  );
}

function StartButtons({ tx, hasDraft, onStart, onResume }: Pick<Props, "tx" | "hasDraft" | "onStart" | "onResume">) {
  return (
    <>
      <button
        type="button"
        onClick={onStart}
        className="inline-flex min-h-[54px] w-full items-center justify-center rounded-[2px] bg-indigo px-7 text-[16px] font-extrabold text-cream transition-transform hover:-translate-y-0.5 hover:bg-indigo-700 sm:w-auto"
      >
        {tx("Крећемо")} →
      </button>
      {hasDraft && (
        <button type="button" onClick={onResume} className="min-h-11 text-[16px] font-bold underline underline-offset-4">
          {tx("Настави сачувану пријаву")}
        </button>
      )}
    </>
  );
}
