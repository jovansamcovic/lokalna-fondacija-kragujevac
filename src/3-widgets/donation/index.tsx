"use client";

import { useTranslations } from "next-intl";
import QRCode from "qrcode";
import { useEffect, useId, useState } from "react";

import { ipsPayload, PAYMENT } from "@/src/6-shared/config";

const AMOUNTS = [500, 1000, 2000, 5000, 10000];
const CHIP_COLORS = ["bg-sun", "bg-leaf", "bg-peri", "bg-orange", "bg-sun"];
const fmt = new Intl.NumberFormat("sr-RS");

/** Izbor iznosa + NBS IPS QR kod koji se pravi za tačno taj iznos. */
export function DonationWidget() {
  const t = useTranslations("Podrzi");
  const otherId = useId();
  const [amount, setAmount] = useState(2000);
  const [custom, setCustom] = useState("");
  const [monthly, setMonthly] = useState(false);
  const [qr, setQr] = useState<{ svg: string; png: string } | null>(null);
  const [copied, setCopied] = useState<string | null>(null);

  const finalAmount = custom ? Math.max(0, Number(custom.replace(/\D/g, ""))) : amount;
  const valid = finalAmount >= 1;

  useEffect(() => {
    if (!valid) return;
    let alive = true;
    const payload = ipsPayload(finalAmount);
    const options = { errorCorrectionLevel: "M" as const, margin: 1, color: { dark: "#000000", light: "#ffffff" } };
    Promise.all([QRCode.toString(payload, { ...options, type: "svg" }), QRCode.toDataURL(payload, { ...options, width: 720 })]).then(
      ([svg, png]) => alive && setQr({ svg, png }),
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

  const rows = [
    { key: "recipient", label: t("recipient"), value: PAYMENT.recipient },
    { key: "account", label: t("account"), value: PAYMENT.accountDisplay },
    { key: "purpose", label: t("purpose"), value: t("purposeText") },
    { key: "code", label: t("code"), value: PAYMENT.paymentCode },
  ];

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_1fr]">
      {/* Izbor */}
      <div className="rounded-[28px] bg-white p-7 shadow-[0_16px_30px_-22px_rgba(36,22,110,0.5)] sm:p-9">
        <div role="group" aria-label={t("frequency")} className="inline-flex rounded-full bg-fog p-1">
          {[false, true].map((isMonthly) => (
            <button
              key={String(isMonthly)}
              type="button"
              aria-pressed={monthly === isMonthly}
              onClick={() => setMonthly(isMonthly)}
              className={[
                "min-h-11 rounded-full px-5 text-[15px] font-bold",
                monthly === isMonthly ? "bg-indigo text-cream" : "text-indigo",
              ].join(" ")}
            >
              {isMonthly ? t("monthly") : t("once")}
            </button>
          ))}
        </div>

        <fieldset className="m-0 mt-7 border-0 p-0">
          <legend className="mb-3 text-[13px] font-bold tracking-[0.12em] uppercase">{t("amountLabel")}</legend>
          <div className="grid grid-cols-3 gap-2">
            {AMOUNTS.map((value, index) => {
              const active = !custom && amount === value;
              return (
                <button
                  key={value}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    setAmount(value);
                    setCustom("");
                  }}
                  className={[
                    "min-h-14 rounded-2xl border-2 text-[18px] font-extrabold",
                    active ? `${CHIP_COLORS[index]} border-indigo` : "border-transparent bg-[#f1eee6] hover:border-indigo/30",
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
              onChange={(event) => setCustom(event.target.value.replace(/\D/g, "").slice(0, 7))}
              className={[
                "min-h-14 w-full rounded-2xl border-2 px-3 text-center text-[18px] font-extrabold outline-none placeholder:font-semibold placeholder:text-indigo/50",
                custom ? "border-indigo bg-sun" : "border-transparent bg-[#f1eee6]",
              ].join(" ")}
            />
          </div>
        </fieldset>

        {monthly && <p className="mt-5 mb-0 rounded-2xl bg-fog p-4 text-[15px] font-semibold">{t("monthlyHint")}</p>}

        <dl className="m-0 mt-7 flex flex-col divide-y divide-indigo/15 border-y border-indigo/15">
          {rows.map((row) => (
            <div key={row.key} className="flex items-center justify-between gap-4 py-3">
              <dt className="text-[13px] font-bold tracking-[0.1em] uppercase">{row.label}</dt>
              <dd className="m-0 flex items-center gap-3 text-right text-[16px] font-semibold">
                <span className={row.key === "account" ? "font-cond text-[22px] tracking-[0.02em]" : ""}>{row.value}</span>
                {(row.key === "account" || row.key === "recipient") && (
                  <button
                    type="button"
                    onClick={() => copy(row.key, row.key === "account" ? PAYMENT.accountDisplay : row.value)}
                    className="min-h-9 rounded-full bg-fog px-3 text-[13px] font-bold hover:bg-sun"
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
      <div className="relative flex flex-col items-center justify-center rounded-[28px] bg-peri p-8 text-center sm:p-10">
        <p className="cond m-0 text-[44px] text-cream">{t("qrTitle")}</p>
        <div className="mt-6 rotate-[-1.5deg] bg-white p-4 shadow-[0_18px_30px_-18px_rgba(36,22,110,0.6)]">
          {qr && valid ? (
            <div
              role="img"
              aria-label={t("qrAlt", { amount: fmt.format(finalAmount) })}
              className="h-[240px] w-[240px] [&>svg]:h-full [&>svg]:w-full"
              dangerouslySetInnerHTML={{ __html: qr.svg }}
            />
          ) : (
            <div className="h-[240px] w-[240px] bg-fog" aria-hidden="true" />
          )}
        </div>
        <p className="cond m-0 mt-6 text-[52px]">
          {fmt.format(finalAmount)} <span className="text-[28px]">RSD</span>
        </p>
        <p className="mt-3 mb-0 max-w-[320px] text-[15px] font-semibold">{t("qrHint")}</p>
        {qr && valid && (
          <a href={qr.png} download={`lfkg-donacija-${finalAmount}.png`} className="mt-4 text-[15px] font-bold">
            {t("qrDownload")} ↓
          </a>
        )}
      </div>
    </div>
  );
}
