"use client";

import { useTranslations } from "next-intl";
import QRCode from "qrcode";
import { useEffect, useId, useRef, useState, useSyncExternalStore } from "react";

import { ipsPayload, PAYMENT } from "@/src/6-shared/config";

const AMOUNTS = [500, 1000, 2000, 5000, 10000];
const fmt = new Intl.NumberFormat("sr-RS");
const noop = () => () => {};
const DEFAULT_AMOUNT = 2000;

/** Iznos iz adrese (/podrzi?iznos=1500), npr. onaj koji je izabran na naslovnoj. */
const amountFromUrl = () => {
  const value = Number(new URLSearchParams(window.location.search).get("iznos"));
  return Number.isInteger(value) && value >= 1 && value <= 9_999_999 ? value : null;
};

/** Izbor iznosa + NBS IPS QR kod koji se pravi za tačno taj iznos. */
export function DonationWidget() {
  const t = useTranslations("Podrzi");
  const otherId = useId();
  // null = posetilac još nije dirao izbor, pa važi iznos iz adrese (ili podrazumevani).
  const [choice, setChoice] = useState<{ amount: number; custom: string } | null>(null);
  const linked = useSyncExternalStore(noop, amountFromUrl, () => null);
  const start = linked ?? DEFAULT_AMOUNT;
  const { amount, custom } = choice ?? { amount: start, custom: AMOUNTS.includes(start) ? "" : String(start) };
  const [monthly, setMonthly] = useState(false);
  const [qr, setQr] = useState<{ svg: string; png: string } | null>(null);
  const [copied, setCopied] = useState<string | null>(null);
  const [shareCopied, setShareCopied] = useState(false);
  const canShare = useSyncExternalStore(
    noop,
    () => typeof navigator.share === "function",
    () => false,
  );
  const qrFile = useRef<File | null>(null);
  const qrBox = useRef<HTMLDivElement>(null);

  // Na telefonu je QR ispod izbora iznosa: posle izbora glatko se spusti do njega.
  const revealQr = () => {
    if (!window.matchMedia("(max-width: 1023px)").matches) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    requestAnimationFrame(() => qrBox.current?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" }));
  };

  const finalAmount = custom ? Math.max(0, Number(custom.replace(/\D/g, ""))) : amount;
  const valid = finalAmount >= 1;

  useEffect(() => {
    if (!valid) return;
    let alive = true;
    const payload = ipsPayload(finalAmount);
    const options = { errorCorrectionLevel: "M" as const, margin: 1, color: { dark: "#000000", light: "#ffffff" } };
    Promise.all([QRCode.toString(payload, { ...options, type: "svg" }), QRCode.toDataURL(payload, { ...options, width: 720 })]).then(
      ([svg, png]) => {
        if (!alive) return;
        setQr({ svg, png });
        // Fajl se pravi unapred: Safari dozvoljava deljenje samo odmah posle dodira, bez čekanja.
        qrFile.current = dataUrlToFile(png, `lfkg-donacija-${finalAmount}.png`);
      },
    );
    return () => {
      alive = false;
    };
  }, [finalAmount, valid]);

  const copy = async (key: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(key);
      window.setTimeout(() => setCopied(null), 1800);
    } catch {
      setCopied(null);
    }
  };

  const share = async () => {
    const url = window.location.href.split("#")[0];
    const title = t("shareTitle");
    const text = t("shareText", { amount: fmt.format(finalAmount), account: PAYMENT.accountDisplay });
    const file = qrFile.current;
    try {
      if (file && navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file], title, text: `${text}\n${url}` });
        return;
      }
      if (typeof navigator.share === "function") {
        await navigator.share({ title, text, url });
        return;
      }
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return;
    }
    try {
      await navigator.clipboard.writeText(`${text}\n${url}`);
      setShareCopied(true);
      window.setTimeout(() => setShareCopied(false), 2600);
    } catch {
      setShareCopied(false);
    }
  };

  const rows = [
    { key: "recipient", label: t("recipient"), value: PAYMENT.recipient },
    { key: "account", label: t("account"), value: PAYMENT.accountDisplay },
    { key: "purpose", label: t("purpose"), value: t("purposeText") },
    { key: "code", label: t("code"), value: PAYMENT.paymentCode },
  ];

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_1fr]">
      {/* Izbor */}
      <div className="ui-card">
        <div role="group" aria-label={t("frequency")} className="inline-flex rounded-[2px] bg-fog p-1">
          {[false, true].map((isMonthly) => (
            <button
              key={String(isMonthly)}
              type="button"
              aria-pressed={monthly === isMonthly}
              onClick={() => setMonthly(isMonthly)}
              className={[
                "min-h-11 rounded-[2px] px-5 text-[15px] font-bold",
                monthly === isMonthly ? "bg-indigo text-cream" : "text-indigo",
              ].join(" ")}
            >
              {isMonthly ? t("monthly") : t("once")}
            </button>
          ))}
        </div>

        <fieldset className="m-0 mt-7 border-0 p-0">
          <legend className="ui-kicker">{t("amountLabel")}</legend>
          <div className="grid grid-cols-3 gap-2">
            {AMOUNTS.map((value) => {
              const active = !custom && amount === value;
              return (
                <button
                  key={value}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    setChoice({ amount: value, custom: "" });
                    revealQr();
                  }}
                  className={[
                    "min-h-14 rounded-[2px] text-[16px] font-bold transition-colors",
                    active ? "bg-indigo text-cream" : "bg-fog hover:bg-[#dedbd3]",
                  ].join(" ")}
                >
                  {fmt.format(value)}
                </button>
              );
            })}
            <label htmlFor={otherId} className="sr-only">{t("other")}</label>
            <input
              id={otherId}
              inputMode="numeric"
              placeholder={t("otherPlaceholder")}
              value={custom}
              enterKeyHint="done"
              onChange={(event) => setChoice({ amount, custom: event.target.value.replace(/\D/g, "").slice(0, 7) })}
              // Ne pomera stranu dok se kuca; tek kad se unos završi (Enter / „Gotovo“ ili izlazak iz polja).
              onKeyDown={(event) => {
                if (event.key === "Enter") event.currentTarget.blur();
              }}
              onBlur={() => {
                if (custom) revealQr();
              }}
              className={[
                "min-h-14 w-full rounded-[2px] px-3 text-center text-[16px] font-bold outline-none placeholder:font-semibold placeholder:text-indigo/70 focus-visible:shadow-[inset_0_0_0_2px_var(--color-indigo)]",
                custom ? "bg-indigo text-cream placeholder:text-cream/60" : "bg-fog",
              ].join(" ")}
            />
          </div>
        </fieldset>

        {monthly && <p className="mt-5 mb-0 rounded-[2px] bg-fog p-4 text-[15px] font-semibold">{t("monthlyHint")}</p>}

        <dl className="m-0 mt-7 flex flex-col divide-y divide-indigo/15 border-y border-indigo/15">
          {rows.map((row) => (
            <div key={row.key} className="flex flex-col items-start gap-1 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
              <dt className="text-[12px] font-semibold tracking-[0.1em] uppercase">{row.label}</dt>
              <dd className="m-0 flex w-full items-center justify-between gap-3 text-[16px] font-semibold sm:w-auto sm:justify-end sm:text-right">
                <span className={row.key === "account" ? "text-[15px] tabular-nums whitespace-nowrap sm:text-[16px]" : ""}>{row.value}</span>
                {(row.key === "account" || row.key === "recipient") && (
                  <button
                    type="button"
                    onClick={() => copy(row.key, row.key === "account" ? PAYMENT.accountDisplay : row.value)}
                    className="min-h-11 shrink-0 rounded-[2px] bg-fog px-3 text-[13px] font-bold hover:bg-sun"
                  >
                    {copied === row.key ? t("copied") : t("copy")}
                  </button>
                )}
              </dd>
            </div>
          ))}
        </dl>
      </div>

      {/* QR */}
      <div ref={qrBox} className="relative flex scroll-mt-24 flex-col items-center justify-center rounded-[2px] bg-peri p-8 text-center sm:p-10">
        <p className="ui-kicker !mb-0 !text-indigo">{t("qrTitle")}</p>
        <div className="mt-5 rounded-[2px] bg-white p-4">
          {qr && valid ? (
            <div
              role="img"
              aria-label={t("qrAlt", { amount: fmt.format(finalAmount) })}
              className="h-[clamp(180px,60vw,240px)] w-[clamp(180px,60vw,240px)] [&>svg]:h-full [&>svg]:w-full"
              dangerouslySetInnerHTML={{ __html: qr.svg }}
            />
          ) : (
            <div className="h-[clamp(180px,60vw,240px)] w-[clamp(180px,60vw,240px)] bg-fog" aria-hidden="true" />
          )}
        </div>
        <p className="ui-num m-0 mt-6 text-[40px]">
          {fmt.format(finalAmount)} <span className="text-[20px]">RSD</span>
        </p>
        <p className="mt-3 mb-0 max-w-[320px] text-[15px] font-medium">
          <span className="max-lg:hidden">{t("qrHint")}</span>
          <span className="lg:hidden">{t("qrHintPhone")}</span>
        </p>
        {qr && valid && (
          <div className="mt-5 flex flex-col items-center gap-3">
            <div className="flex flex-wrap justify-center gap-2.5">
            <a
              href={qr.png}
              download={`lfkg-donacija-${finalAmount}.png`}
              className="inline-flex min-h-12 items-center rounded-[2px] bg-sun px-6 text-[15px] font-bold text-indigo no-underline transition-transform hover:-translate-y-0.5"
            >
              {t("qrDownload")} ↓
            </a>
            <button type="button" onClick={share} className="inline-flex min-h-12 items-center gap-2.5 rounded-[2px] bg-indigo px-6 text-[15px] font-bold text-cream transition-transform hover:-translate-y-0.5">
              <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                {canShare ? (
                  <path d="M12 3v12M7 8l5-5 5 5M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6" />
                ) : (
                  <path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" />
                )}
              </svg>
              {t("share")}
            </button>
            </div>
            <p role="status" className="m-0 min-h-[1.2em] max-w-[300px] text-[13px] font-semibold">
              {shareCopied ? t("shareCopied") : ""}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

/** data:image/png;base64,… → File, bez mrežnog zahteva. */
function dataUrlToFile(dataUrl: string, name: string) {
  const [head, body] = dataUrl.split(",");
  const type = /data:([^;]+)/.exec(head)?.[1] ?? "image/png";
  const bytes = Uint8Array.from(atob(body), (char) => char.charCodeAt(0));
  return new File([bytes], name, { type });
}
