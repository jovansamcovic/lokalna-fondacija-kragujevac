"use client";

import { useTranslations } from "next-intl";

import type { StoryFriend } from "../model/types";

type Props = {
  names: string[];
  active: number;
  hidden: boolean;
  friends: StoryFriend[];
  onGo: (index: number) => void;
};

const R = 17;
const C = 2 * Math.PI * R;

/** Donja traka početne: krug napretka kroz priču i prijatelji fondacije koji su uvek na ekranu. */
export function Dock({ names, active, hidden, friends, onGo }: Props) {
  const t = useTranslations("Story");
  const total = names.length;
  const progress = (active + 1) / total;

  return (
    <div
      className={[
        "st-dock fixed inset-x-0 bottom-0 z-40 border-t border-indigo/10 bg-cream/92 backdrop-blur-md transition-transform duration-300",
        hidden ? "translate-y-full" : "",
      ].join(" ")}
      inert={hidden}
    >
      <div className="mx-auto flex h-[var(--story-dock)] max-w-[1320px] items-center gap-3 px-3 sm:gap-5 sm:px-10">
        <nav aria-label={t("progress", { current: active + 1, total })} className="flex shrink-0 items-center gap-3">
          <div className="relative h-12 w-12 shrink-0">
            <svg viewBox="0 0 48 48" className="h-full w-full -rotate-90" aria-hidden="true">
              <circle cx="24" cy="24" r={R} fill="none" stroke="currentColor" strokeOpacity=".14" strokeWidth="4" />
              <circle
                cx="24"
                cy="24"
                r={R}
                fill="none"
                stroke="var(--color-peri-ink)"
                strokeWidth="4"
                strokeLinecap="round"
                strokeDasharray={C}
                strokeDashoffset={C * (1 - progress)}
                className="transition-[stroke-dashoffset] duration-500"
              />
            </svg>
            <span className="absolute inset-0 grid place-items-center text-[12px] font-extrabold">
              {active + 1}/{total}
            </span>
          </div>
          <ol className="m-0 hidden list-none gap-1 p-0 md:flex">
            {names.map((name, i) => (
              <li key={name}>
                <button
                  type="button"
                  onClick={() => onGo(i)}
                  aria-label={t("goTo", { name })}
                  aria-current={i === active ? "step" : undefined}
                  className="group grid h-8 w-6 place-items-center"
                >
                  <span
                    className={[
                      "block h-2.5 rounded-full transition-all duration-300",
                      i === active ? "w-2.5 bg-peri-ink" : i < active ? "w-2.5 bg-sun" : "w-2.5 bg-indigo/20 group-hover:bg-indigo/40",
                    ].join(" ")}
                  />
                </button>
              </li>
            ))}
          </ol>
          <p className="m-0 hidden min-w-[150px] text-[14px] leading-tight font-bold lg:block">
            {names[active]}
            <span className="block text-[12px] font-medium text-indigo-700">
              {active < total - 1 ? t("next", { name: names[active + 1] }) : t("end")}
            </span>
          </p>
        </nav>

        <section aria-label={t("friends")} className="flex min-w-0 flex-1 items-center gap-3 border-l border-indigo/10 pl-3 sm:pl-5">
          <span className="cond hidden shrink-0 text-[15px] text-peri-ink sm:block">{t("friends")}</span>
          <div className="st-marquee min-w-0 flex-1 overflow-hidden">
            <div className="st-marquee-track flex w-max items-center">
              {[0, 1].map((copy) => (
                <ul key={copy} aria-hidden={copy === 1} className="m-0 flex list-none items-center gap-2 p-0 pr-2">
                  {friends.map((friend) => (
                    <li key={friend.name}>
                      {friend.href ? (
                        <a
                          href={friend.href}
                          target="_blank"
                          rel="noopener"
                          title={friend.role}
                          tabIndex={copy === 1 ? -1 : undefined}
                          className="inline-flex h-9 items-center rounded-full bg-sun px-3.5 text-[13px] font-bold whitespace-nowrap text-indigo no-underline hover:bg-orange"
                        >
                          {friend.name}
                        </a>
                      ) : (
                        <span
                          title={friend.role}
                          className="inline-flex h-9 items-center rounded-full bg-white px-3.5 text-[13px] font-bold whitespace-nowrap shadow-[inset_0_0_0_1.5px_rgba(36,22,110,0.15)]"
                        >
                          {friend.name}
                        </span>
                      )}
                    </li>
                  ))}
                </ul>
              ))}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
