"use client";

import { useTranslations } from "next-intl";
import { useRef, type CSSProperties } from "react";

import type { StoryFriend } from "../model/types";

/** Boja svake stanice: ivica „sledeća stanica“ se oboji u boju stanice u koju vodi. */
const STATION_COLORS = [
  "var(--color-sun)",
  "var(--color-sun)",
  "var(--color-peri)",
  "var(--color-leaf)",
  "var(--color-orange)",
  "var(--color-sun)",
];

type Props = {
  names: string[];
  hints: string[];
  current: number;
  friends: StoryFriend[];
  onGo: (index: number) => void;
  onNext: () => void;
  onPrev: () => void;
};

const Arrow = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
);
const Again = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
    <path d="M4 12a8 8 0 1 0 2.4-5.7M4 4v4.5h4.5" />
  </svg>
);

/**
 * Navigacija ture: desna ivica ekrana je sledeća stanica (na telefonu kosi pojas preko dna),
 * linija stanica (na telefonu uspravno uz levu ivicu), strelica nazad i traka sa prijateljima fondacije.
 */
export function TourNav({ names, hints, current, friends, onGo, onNext, onPrev }: Props) {
  const t = useTranslations("Story.tour");
  const edge = useRef<HTMLButtonElement>(null);
  const total = names.length;
  const last = current === total - 1;
  const next = last ? 0 : current + 1;
  const no = String(next + 1).padStart(2, "0");

  const advance = () => {
    const el = edge.current;
    if (el && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      // data-* atributi, ne klase: React pri promeni stanice prepisuje className.
      delete el.dataset.go;
      void el.offsetWidth;
      el.dataset.go = "";
    }
    // Posle klika ivica se skupi; ponovo se širi tek kad miš ponovo uđe u nju.
    if (el) el.dataset.rest = "";
    onNext();
  };

  return (
    <>
      <button
        ref={edge}
        type="button"
        onClick={advance}
        onMouseEnter={(e) => {
          // Ponovni ulazak miša (posle animacije prelaska) opet dozvoljava širenje ivice.
          if (e.currentTarget.dataset.go === undefined) delete e.currentTarget.dataset.rest;
        }}
        onAnimationEnd={(e) => delete e.currentTarget.dataset.go}
        className={["tr-edge", current === 0 ? "tr-pulse" : ""].join(" ")}
        style={{ "--nc": last ? "var(--color-orange)" : STATION_COLORS[next] } as CSSProperties}
        aria-label={last ? t("againAria", { name: names[0] }) : t("nextAria", { name: names[next] })}
      >
        <span className="tr-vert" aria-hidden="true">
          <small>
            {last ? t("again") : t("next")} · <span>{no}</span>
          </small>
          <b>{names[next]}</b>
        </span>
        <span className="tr-ar" aria-hidden="true">
          {last ? <Again /> : <Arrow />}
        </span>
        <span className="tr-peek" aria-hidden="true">
          <small>
            {t("nextStation")} · {no}/{String(total).padStart(2, "0")}
          </small>
          <b>{names[next]}</b>
          <em>{hints[next]}</em>
        </span>
      </button>

      <div className="tr-dock">
        <div className="tr-bar">
          <button type="button" className="tr-back" onClick={onPrev} disabled={current === 0} aria-label={t("back")}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
              <path d="M19 12H5M11 6l-6 6 6 6" />
            </svg>
          </button>
          <nav className="tr-line" aria-label={t("line")} style={{ "--p": current / (total - 1) } as CSSProperties}>
            <span className="tr-fill" aria-hidden="true" />
            {names.map((name, i) => (
              <button
                key={name}
                type="button"
                onClick={() => onGo(i)}
                className={["tr-stn", i < current ? "tr-done" : "", i === current ? "tr-cur" : ""].join(" ")}
                aria-current={i === current ? "step" : undefined}
                aria-label={t("station", { number: i + 1, name })}
              >
                <i>{i + 1}</i>
                <span>{name}</span>
              </button>
            ))}
          </nav>
        </div>

        <section className="tr-friends" aria-label={t("friends")}>
          <span className="tr-friends-label">{t("friends")}</span>
          <div className="tr-friends-wrap">
            <div className="tr-friends-track">
              {[0, 1].map((copy) => (
                <ul key={copy} aria-hidden={copy === 1}>
                  {friends.map((friend) => (
                    <li key={friend.name}>
                      {friend.href ? (
                        <a href={friend.href} target="_blank" rel="noopener" title={friend.role} tabIndex={copy === 1 ? -1 : undefined}>
                          {friend.name}
                        </a>
                      ) : (
                        <span title={friend.role}>{friend.name}</span>
                      )}
                    </li>
                  ))}
                </ul>
              ))}
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
