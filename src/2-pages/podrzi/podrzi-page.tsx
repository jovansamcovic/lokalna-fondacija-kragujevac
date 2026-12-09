import { getLocale, getTranslations } from "next-intl/server";

import { DonationWidget } from "@/src/3-widgets/donation";
import { ORG, PAYMENT, SITE_URL } from "@/src/6-shared/config";
import { localizedPath } from "@/src/i18n/routing";
import { buttonClass } from "@/src/6-shared/ui/button";
import { Blob, Chevrons, Flower } from "@/src/6-shared/ui/decor";
import { JsonLd } from "@/src/6-shared/ui/json-ld";

const WHERE_COLORS = ["bg-orange", "bg-peri", "bg-leaf", "bg-sun"];

export async function PodrziPage() {
  const t = await getTranslations("Podrzi");
  const locale = await getLocale();
  const where = t.raw("where") as { tag: string; value: string; text: string }[];
  const events = t.raw("events") as { kicker: string; title: string; text: string }[];

  const donateJsonLd = {
    "@context": "https://schema.org",
    "@type": "DonateAction",
    name: t("title"),
    recipient: { "@id": `${SITE_URL}/#organizacija` },
    target: `${SITE_URL}${localizedPath(locale, "/podrzi/")}`,
    description: `IPS QR / ${PAYMENT.accountDisplay}`,
  };

  return (
    <>
      <JsonLd data={donateJsonLd} />

      <section className="relative overflow-hidden">
        <Blob className="pointer-events-none absolute -top-24 -right-56 w-[820px] max-w-none text-sun" />
        <Flower className="pointer-events-none absolute top-10 left-[46%] hidden w-20 text-peri lg:block" />
        <div className="relative mx-auto max-w-[1320px] px-5 pt-10 pb-20 sm:px-10">
          <p className="cond m-0 mb-6 flex items-center gap-3 text-[22px] tracking-[0.06em] text-peri-ink">
            <Chevrons className="w-20" />
            {t("kicker")}
          </p>
          <h1 className="m-0 max-w-[880px] font-alt text-[clamp(44px,6vw,88px)] leading-[0.98] font-extrabold tracking-[-0.02em]">
            {t("title")}
          </h1>
          <p className="mt-6 mb-12 max-w-[620px] text-[20px] leading-[1.55] font-medium">{t("lead")}</p>
          <DonationWidget />
        </div>
      </section>

      <section className="bg-fog">
        <div className="mx-auto grid grid-cols-1 max-w-[1320px] gap-12 px-5 py-24 sm:px-10 lg:grid-cols-[0.7fr_1.3fr]">
          <div>
            <h2 className="cond m-0 text-[clamp(64px,7vw,104px)] text-peri-ink">{t("whereTitle")}</h2>
            <p className="mt-4 mb-0 -rotate-2 font-hand text-[32px]">{t("whereHand")} ↘</p>
          </div>
          <dl className="m-0 grid border-2 border-indigo bg-cream sm:grid-cols-2">
            {where.map((row, index) => (
              <div key={row.tag} className="border-2 border-indigo p-6">
                <dt className={`tag ${WHERE_COLORS[index]}`}>{row.tag}</dt>
                <dd className="m-0 mt-4">
                  <span className="cond block text-[48px]">{row.value}</span>
                  <span className="text-[16px] font-medium">{row.text}</span>
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="mx-auto max-w-[1320px] px-5 py-24 sm:px-10">
        <h2 className="m-0 font-alt text-[clamp(34px,4vw,52px)] font-extrabold">{t("eventsTitle")}</h2>
        <p className="mt-3 mb-12 text-[18px] font-medium">{t("eventsLead")}</p>
        <div className="grid grid-cols-1 gap-7 md:grid-cols-3">
          <article className="flex min-h-[340px] -rotate-1 flex-col justify-between bg-slate p-8 text-cream">
            <h3 className="cond m-0 text-[48px]">
              <span className="block text-leaf">{events[0].kicker}</span>
              {events[0].title}
            </h3>
            <p className="m-0 bg-orange p-5 text-[16px] leading-[1.5] font-semibold text-indigo">{events[0].text}</p>
          </article>
          <article className="flex min-h-[340px] rotate-[1.2deg] flex-col justify-between bg-sage-fog p-8">
            <h3 className="cond m-0 text-[52px] sm:text-[64px] text-peri-ink">
              {events[1].kicker}
              <br />
              {events[1].title}
            </h3>
            <p className="m-0 -rotate-2 border-[1.5px] border-indigo bg-sun p-5 text-[16px] leading-[1.5] font-semibold">{events[1].text}</p>
          </article>
          <article className="flex min-h-[340px] -rotate-[0.6deg] flex-col justify-between bg-sun p-8">
            <h3 className="cond m-0 text-[52px] sm:text-[64px]">
              {events[2].title}
              <span className="mt-2 block font-hand text-[28px] font-normal normal-case">{events[2].kicker}</span>
            </h3>
            <p className="m-0 text-[16px] leading-[1.5] font-semibold">{events[2].text}</p>
          </article>
        </div>
        <p className="mt-10 mb-0 text-[16px] font-semibold">
          <a href={ORG.instagram} target="_blank" rel="noopener">Instagram @lokalna.fondacija.kragujevac ↗</a>
        </p>
      </section>

      <section className="bg-indigo text-cream">
        <div className="mx-auto flex max-w-[1320px] flex-wrap items-center justify-between gap-10 px-5 py-20 sm:px-10">
          <div className="max-w-[640px]">
            <h2 className="m-0 font-alt text-[clamp(34px,4vw,52px)] font-extrabold">{t("companiesTitle")}</h2>
            <p className="mt-4 mb-0 text-[18px] leading-[1.55] text-cream/85">{t("companiesText")}</p>
          </div>
          <a href={`mailto:${ORG.email}`} className={buttonClass("sun")}>
            {t("companiesCta")}
          </a>
        </div>
      </section>
    </>
  );
}
