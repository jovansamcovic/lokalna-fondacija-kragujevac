import type { Ref } from "react";

import { CURRENT_COMPETITION } from "@/src/5-entities/competition";
import { Link } from "@/src/i18n/navigation";

type Props = {
  tx: (text: string) => string;
  headingId: string;
  headingRef: Ref<HTMLHeadingElement>;
  fileName: string;
  replyTo: string;
  sentAt: string;
  downloading: boolean;
  onDownload: () => void;
};

/**
 * Koverta: PDF sklizne unutra, preklop se zatvori, koverta odleti ka suncu, pa se pojavi kvačica.
 * Animacija je u globals.css (.pr-sent …); uz „manje pokreta“ odmah se vidi kraj.
 */
function SentEnvelope({ label }: { label: string }) {
  return (
    <svg viewBox="0 0 346 200" role="img" aria-label={label} className="block w-full max-w-[460px] overflow-visible">
      <circle cx="292" cy="40" r="26" fill="var(--color-sun)" />
      <path className="pr-trail" d="M180 128 C 230 120, 250 90, 300 46" fill="none" stroke="var(--color-peri-ink)" strokeWidth="2.4" strokeLinecap="round" />
      <g className="pr-env">
        <rect x="113" y="98" width="130" height="82" fill="#fffdf6" stroke="var(--color-indigo)" strokeWidth="2.5" />
        <g className="pr-letter">
          <rect x="140" y="62" width="76" height="92" fill="#fff" stroke="var(--color-indigo)" strokeWidth="2" />
          <rect x="148" y="72" width="26" height="12" fill="var(--color-indigo)" />
          <text x="161" y="81.5" fontFamily="Montserrat, sans-serif" fontSize="8" fontWeight="800" fill="var(--color-cream)" textAnchor="middle">
            PDF
          </text>
          <path d="M148 94h58M148 103h50M148 112h56M148 121h40" stroke="var(--color-peri)" strokeWidth="3" strokeLinecap="round" />
        </g>
        <path d="M113 180V114l65 40 65-40v66z" fill="var(--color-sun)" stroke="var(--color-indigo)" strokeWidth="2.5" strokeLinejoin="round" />
        <path className="pr-flap" d="M113 98h130l-65 46z" fill="var(--color-peri)" stroke="var(--color-indigo)" strokeWidth="2.5" strokeLinejoin="round" />
      </g>
      <g className="pr-ok">
        <circle cx="178" cy="132" r="32" fill="#3b7a46" />
        <path d="M163 132l10 10 20-22" fill="none" stroke="var(--color-cream)" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
      </g>
      <path d="M40 190h266" stroke="var(--color-indigo)" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}

const NEXT = [
  { bg: "bg-sun", when: CURRENT_COMPETITION.deadlineLabel, what: "Затварамо пријаве" },
  { bg: "bg-peri", when: "Крај јануара", what: "Комисија бира идеје и јавља се мејлом" },
  { bg: "bg-leaf", when: "До 31. августа 2027.", what: "Остварујете идеју у свом крају" },
] as const;

/** Poslednji ekran: animacija poslatog mejla, šta je poslato i šta sledi. */
export function ApplicationSent({ tx, headingId, headingRef, fileName, replyTo, sentAt, downloading, onDownload }: Props) {
  return (
    <div className="pr-sent grid grid-cols-1 items-center gap-6 lg:grid-cols-[1.1fr_0.9fr] lg:gap-16">
      <div className="lg:order-2">
        <SentEnvelope label={tx("Коверта са PDF пријавом одлази фондацији")} />
      </div>
      <div className="flex flex-col gap-4">
        <p className="m-0 inline-flex items-center gap-2 text-[14px] font-bold text-indigo-700">
          <span className="h-2 w-2 rounded-full bg-[#4f9a5a]" aria-hidden="true" />
          {tx(`Пријава послата · ${sentAt}`)}
        </p>
        <h1
          id={headingId}
          ref={headingRef}
          tabIndex={-1}
          className="m-0 font-alt text-[clamp(30px,3.6vw,48px)] leading-[1.08] font-extrabold tracking-[-0.025em] text-balance outline-none"
        >
          {tx("Хвала!")} <em className="text-peri-ink not-italic">{tx("Ваша идеја је стигла.")}</em>
        </h1>
        <div className="pr-to flex items-center gap-3 self-stretch rounded-[2px] bg-[#fffdf6] p-3 shadow-[inset_0_0_0_1.5px_rgba(36,22,110,0.12)] sm:self-start">
          <span className="grid h-9 w-7 shrink-0 place-items-end justify-center bg-indigo pb-1 text-[8px] font-extrabold text-cream" aria-hidden="true">
            PDF
          </span>
          <span className="min-w-0 text-[13px]">
            <span className="block truncate font-extrabold">{fileName}</span>
            <span className="block text-indigo-700">
              {tx(`стигло фондацији · одговор стиже на ${replyTo || "ваш мејл"}`)}
            </span>
          </span>
        </div>

        <p className="m-0 mt-2 font-cond text-[13px] font-medium tracking-[0.14em] text-peri-ink uppercase">{tx("Шта следи")}</p>
        <ol className="m-0 flex list-none flex-col gap-3 p-0">
          {NEXT.map((item, index) => (
            <li key={item.what} className="flex items-center gap-3">
              <span className={`${item.bg} grid h-9 w-9 shrink-0 place-items-center font-cond text-[18px] font-bold`}>{index + 1}</span>
              <span>
                <span className="block font-cond text-[12px] font-medium tracking-[0.12em] text-peri-ink uppercase">{tx(item.when)}</span>
                <span className="block text-[16px] font-extrabold">{tx(item.what)}</span>
              </span>
            </li>
          ))}
        </ol>

        <div className="mt-3 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={onDownload}
            disabled={downloading}
            className="inline-flex min-h-[52px] flex-1 items-center justify-center rounded-[2px] px-5 text-[15px] font-extrabold shadow-[inset_0_0_0_1.5px_rgba(36,22,110,0.25)] hover:shadow-[inset_0_0_0_1.5px_var(--color-indigo)] disabled:opacity-60 sm:flex-none"
          >
            {downloading ? tx("Правим PDF…") : `↓ ${tx("Твој PDF")}`}
          </button>
          <Link
            href="/"
            className="inline-flex min-h-[52px] flex-[1.3] items-center justify-center rounded-[2px] bg-indigo px-6 text-[15px] font-extrabold text-cream no-underline hover:bg-indigo-700 sm:flex-none"
          >
            {tx("На почетну")} →
          </Link>
        </div>
      </div>
    </div>
  );
}
