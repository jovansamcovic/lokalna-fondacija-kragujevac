import Image from "next/image";
import { getLocale, getTranslations } from "next-intl/server";

import { LatestProjects } from "@/src/4-features/latest-projects";
import { inScript } from "@/src/6-shared/lib/translit";
import { ButtonLink } from "@/src/6-shared/ui/button";

const AREA_DOTS = ["bg-orange", "bg-leaf", "bg-sun", "bg-peri", "bg-orange", "bg-leaf"];

export async function ONamaPage() {
  const t = await getTranslations("ONama");
  const locale = await getLocale();
  const values = t.raw("values") as string[];
  const areas = t.raw("areas") as { name: string; text: string }[];
  const timeline = t.raw("timeline") as { date: string; text: string }[];

  return (
    <>
      {/* UVOD */}
      <section className="ui-sec">
        <div className="ui-wrap grid grid-cols-1 items-center gap-12 lg:grid-cols-[1.15fr_0.85fr] lg:gap-20">
          <div>
            <p className="ui-kicker">{t("kicker")}</p>
            <h1 className="ui-h1">{t("title")}</h1>
            <p className="ui-lead">{t("lead")}</p>
            <p className="mt-6 mb-0 max-w-[34em] font-hand text-[24px] leading-[1.25] text-peri-ink">{t("circle")}</p>
          </div>
          <figure className="m-0 mx-auto w-full max-w-[380px]">
            <Image
              src="/brand/plakat-sara-elzik.webp"
              alt={inScript(locale, "Илустрација Крагујевца, Сара Елзик за Локалну фондацију Крагујевац")}
              width={720}
              height={926}
              priority
              sizes="(min-width: 1024px) 380px, 90vw"
              className="h-auto w-full rounded-none"
            />
            <figcaption className="mt-3 text-center text-[13px] font-semibold text-indigo-700">
              {inScript(locale, "Илустрација: Сара Елзик")}
            </figcaption>
          </figure>
        </div>
      </section>

      {/* MISIJA · VIZIJA · VREDNOSTI */}
      <section className="ui-sec ui-fog">
        <div className="ui-wrap grid gap-4 lg:grid-cols-3">
          <div className="ui-card">
            <p className="ui-kicker">{t("missionTitle")}</p>
            <p className="m-0 text-[17px] leading-[1.55] font-medium">{t("mission")}</p>
          </div>
          <div className="ui-card">
            <p className="ui-kicker">{t("visionTitle")}</p>
            <p className="m-0 text-[17px] leading-[1.55] font-medium">{t("vision")}</p>
          </div>
          <div className="ui-card">
            <p className="ui-kicker">{t("valuesTitle")}</p>
            <ul className="m-0 flex list-none flex-wrap gap-2 p-0">
              {values.map((value, index) => (
                <li
                  key={value}
                  className={`rounded-[2px] px-4 py-2 text-[15px] font-bold ${["bg-sun", "bg-leaf", "bg-peri"][index % 3]}`}
                >
                  {value}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* PROJEKTI */}
      <LatestProjects title={t("latestTitle")} />

      {/* OBLASTI */}
      <section className="ui-sec !pt-0">
        <div className="ui-wrap">
          <h2 className="ui-h2">{t("areasTitle")}</h2>
          <p className="ui-lead">{t("areasLead")}</p>
          <ul className="m-0 mt-9 grid list-none gap-x-10 gap-y-9 p-0 sm:grid-cols-2 lg:grid-cols-3">
            {areas.map((area, index) => (
              <li key={area.name} className="border-t border-indigo/15 pt-6">
                <span aria-hidden="true" className={`mb-4 block h-3 w-3 rounded-full ${AREA_DOTS[index % AREA_DOTS.length]}`} />
                <h3 className="ui-h3">{area.name}</h3>
                <p className="mt-2 mb-0 text-[15px] leading-[1.6] text-indigo-700">{area.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* PRIČA */}
      <section className="ui-sec ui-fog">
        <div className="ui-wrap grid grid-cols-1 gap-12 lg:grid-cols-[0.75fr_1.25fr] lg:gap-20">
          <div>
            <h2 className="ui-h2">{t("timelineTitle")}</h2>
            <p className="ui-lead">{t("network")}</p>
          </div>
          <ol className="m-0 list-none p-0">
            {timeline.map((item) => (
              <li key={item.date} className="grid grid-cols-[18px_1fr] gap-x-5 pb-8 last:pb-0">
                <span aria-hidden="true" className="relative flex justify-center">
                  <span className="mt-1.5 h-3.5 w-3.5 rounded-full bg-peri-ink" />
                  <span className="absolute top-6 bottom-[-28px] w-px bg-indigo/20 [li:last-child_&]:hidden" />
                </span>
                <div>
                  <p className="ui-num m-0 text-[18px] text-peri-ink">{item.date}</p>
                  <p className="mt-1.5 mb-0 text-[16px] leading-[1.55]">{item.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* POZIV */}
      <section className="ui-sec">
        <div className="ui-wrap">
          <div className="flex flex-wrap items-center justify-between gap-6 rounded-[2px] bg-sun p-8 sm:p-10">
            <h2 className="ui-h2 max-w-[620px]">{t("cta")}</h2>
            <div className="flex flex-wrap gap-3">
              <ButtonLink href="/podrzi">{inScript(locale, "Донирај")} →</ButtonLink>
              <ButtonLink href="/konkurs" variant="outline">
                {inScript(locale, "Пријави идеју")}
              </ButtonLink>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
