import { getLocale, getTranslations } from "next-intl/server";

import { CompetitionSwitch } from "@/src/4-features/competition-switch";
import { LatestProjects } from "@/src/4-features/latest-projects";
import { isCompetitionOpen } from "@/src/5-entities/competition";
import { DonationWidget } from "@/src/3-widgets/donation";
import { getProjects } from "@/src/5-entities/project/api/projects";
import { ORG, PAYMENT, SITE_URL } from "@/src/6-shared/config";
import { localizedPath } from "@/src/i18n/routing";
import { buttonClass } from "@/src/6-shared/ui/button";
import { JsonLd } from "@/src/6-shared/ui/json-ld";

const WHERE_DOTS = ["bg-orange", "bg-peri", "bg-leaf", "bg-sun"];
const EVENT_COLORS = ["bg-peri", "bg-leaf", "bg-orange"];

export async function PodrziPage() {
  const t = await getTranslations("Podrzi");
  const locale = await getLocale();
  // "{projects}" u porukama zamenjuje se brojem objavljenih projekata iz Payload-a.
  const projectCount = (await getProjects()).length;
  const where = (t.raw("where") as { tag: string; value: string; text: string }[]).map((row) =>
    row.value === "{projects}" ? { ...row, value: t("projectsValue", { count: projectCount }) } : row,
  );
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

      {/* DONACIJA */}
      <section className="ui-sec !pt-8 lg:!pt-12">
        <div className="ui-wrap">
          <p className="ui-kicker">{t("kicker")}</p>
          <h1 className="ui-h1 max-w-[860px]">{t("title")}</h1>
          <p className="ui-lead mb-8">{t("lead")}</p>
          <DonationWidget />
        </div>
      </section>

      {/* ŠTA SU DONACIJE URADILE */}
      <LatestProjects title={t("impactTitle")} />

      {/* GDE IDE NOVAC */}
      <section className="ui-sec ui-fog">
        <div className="ui-wrap grid grid-cols-1 gap-12 lg:grid-cols-[0.7fr_1.3fr] lg:gap-20">
          <div>
            <h2 className="ui-h2">{t("whereTitle")}</h2>
            <p className="ui-lead">{t("whereHand")}</p>
          </div>
          <dl className="m-0 grid gap-4 sm:grid-cols-2">
            {where.map((row, index) => (
              <div key={row.tag} className="ui-card">
                <dt className="flex items-center gap-2.5 text-[12px] font-bold tracking-[0.1em] uppercase">
                  <span aria-hidden="true" className={`h-3 w-3 rounded-full ${WHERE_DOTS[index % WHERE_DOTS.length]}`} />
                  {row.tag}
                </dt>
                <dd className="m-0 mt-4">
                  <span className="ui-num block text-[34px]">{row.value}</span>
                  <span className="mt-1.5 block text-[15px] leading-[1.5] font-medium text-indigo-700">
                    {index === where.length - 1 ? (
                      <CompetitionSwitch initial={isCompetitionOpen()} open={row.text} closed={t("whereClosed")} />
                    ) : (
                      row.text
                    )}
                  </span>
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* DOGAĐAJI */}
      <section className="ui-sec">
        <div className="ui-wrap">
          <h2 className="ui-h2">{t("eventsTitle")}</h2>
          <p className="ui-lead">{t("eventsLead")}</p>
          <div className="mt-9 grid grid-cols-1 gap-4 md:grid-cols-3">
            {events.map((event, index) => (
              <article key={event.title} className="ui-card flex flex-col">
                <span className={`self-start rounded-[2px] px-3.5 py-1.5 text-[13px] font-bold ${EVENT_COLORS[index % EVENT_COLORS.length]}`}>
                  {event.kicker}
                </span>
                <h3 className="ui-h3 mt-5">{event.title}</h3>
                <p className="mt-2 mb-0 text-[15px] leading-[1.6] text-indigo-700">{event.text}</p>
              </article>
            ))}
          </div>
          <p className="mt-8 mb-0 text-[16px] font-bold">
            <a href={ORG.instagram} target="_blank" rel="noopener">
              Instagram @lokalna.fondacija.kragujevac ↗
            </a>
          </p>
        </div>
      </section>

      {/* KOMPANIJE */}
      <section className="pb-[clamp(56px,9vw,112px)]">
        <div className="ui-wrap">
          <div className="flex flex-wrap items-center justify-between gap-8 rounded-[2px] bg-indigo p-8 text-cream sm:p-12">
            <div className="max-w-[620px]">
              <h2 className="ui-h2">{t("companiesTitle")}</h2>
              <p className="mt-4 mb-0 text-[16px] leading-[1.6] text-cream/80">{t("companiesText")}</p>
            </div>
            <a href={`mailto:${ORG.email}`} className={buttonClass("sun")}>
              {t("companiesCta")}
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
