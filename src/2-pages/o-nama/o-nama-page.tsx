import Image from "next/image";
import { getLocale, getTranslations } from "next-intl/server";

import { inScript } from "@/src/6-shared/lib/translit";
import { ButtonLink } from "@/src/6-shared/ui/button";
import { Blob, Burst, Chevrons, Flower } from "@/src/6-shared/ui/decor";

const AREA_COLORS = ["bg-orange", "bg-leaf", "bg-sun", "bg-peri", "bg-cream", "bg-sage-fog"];

export async function ONamaPage() {
  const t = await getTranslations("ONama");
  const locale = await getLocale();
  const values = t.raw("values") as string[];
  const areas = t.raw("areas") as { name: string; text: string }[];
  const timeline = t.raw("timeline") as { date: string; text: string }[];

  return (
    <>
      <section className="relative overflow-hidden">
        <Blob className="pointer-events-none absolute -top-16 -left-56 w-[760px] max-w-none text-sun" />
        <div className="relative mx-auto grid grid-cols-1 max-w-[1320px] items-center gap-14 px-5 pt-12 pb-24 sm:px-10 lg:grid-cols-[0.85fr_1.15fr]">
          <figure className="relative m-0 mx-auto w-full max-w-[400px] -rotate-3 bg-white p-4 pb-14 shadow-[0_20px_34px_-20px_rgba(36,22,110,0.55)]">
            <Image
              src="/brand/plakat-sara-elzik.webp"
              alt={inScript(locale, "Илустрација Крагујевца, Сара Елзик за Локалну фондацију Крагујевац")}
              width={720}
              height={926}
              priority
              sizes="400px"
              className="h-auto w-full"
            />
            <figcaption className="absolute bottom-3 left-5 font-hand text-[26px]">{inScript(locale, "круг солидарности")}</figcaption>
          </figure>
          <div>
            <p className="cond m-0 mb-6 flex items-center gap-3 text-[22px] tracking-[0.06em] text-peri-ink">
              <Chevrons className="w-20" />
              {t("kicker")}
            </p>
            <h1 className="m-0 font-alt text-[clamp(44px,6vw,88px)] leading-[0.98] font-extrabold tracking-[-0.02em]">{t("title")}</h1>
            <p className="mt-7 mb-0 max-w-[560px] text-[20px] leading-[1.55] font-medium">{t("lead")}</p>
            <p className="mt-6 mb-0 max-w-[560px] -rotate-1 font-hand text-[32px] leading-[1.2] text-peri-ink">{t("circle")}</p>
          </div>
        </div>
      </section>

      <section className="bg-fog">
        <div className="mx-auto grid max-w-[1320px] gap-6 px-5 py-24 sm:px-10 lg:grid-cols-3">
          <div className="rounded-[28px] bg-peri p-9">
            <h2 className="cond m-0 text-[56px] text-cream">{t("missionTitle")}</h2>
            <p className="mt-4 mb-0 text-[20px] leading-[1.5] font-semibold">{t("mission")}</p>
          </div>
          <div className="rounded-[28px] bg-orange p-9">
            <h2 className="cond m-0 text-[56px]">{t("visionTitle")}</h2>
            <p className="mt-4 mb-0 text-[20px] leading-[1.5] font-semibold">{t("vision")}</p>
          </div>
          <div className="relative rounded-[28px] bg-cream p-9">
            <Flower className="absolute -top-5 -right-3 w-16 text-leaf" />
            <h2 className="cond m-0 text-[56px] text-peri-ink">{t("valuesTitle")}</h2>
            <ul className="m-0 mt-4 flex list-none flex-col gap-2 p-0">
              {values.map((value, index) => (
                <li key={value}>
                  <span className={`tag ${["bg-sun", "bg-leaf", "bg-peri"][index]}`}>{value}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1320px] px-5 py-24 sm:px-10">
        <div className="mb-14 flex flex-wrap items-center gap-x-10 gap-y-4">
          <h2 className="cond m-0 text-[clamp(44px,8vw,120px)] text-peri-ink">{t("areasTitle")}</h2>
          <Burst className="w-20 text-orange" />
        </div>
        <p className="mt-0 mb-12 max-w-[560px] text-[19px] font-medium">{t("areasLead")}</p>
        <ul className="m-0 grid list-none gap-5 p-0 sm:grid-cols-2 lg:grid-cols-3">
          {areas.map((area, index) => (
            <li key={area.name} className={`${AREA_COLORS[index]} rounded-[24px] p-8`}>
              <h3 className="m-0 font-alt text-[26px] font-extrabold">{area.name}</h3>
              <p className="mt-3 mb-0 text-[17px] leading-[1.55]">{area.text}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="bg-indigo text-cream">
        <div className="mx-auto grid grid-cols-1 max-w-[1320px] gap-14 px-5 py-24 sm:px-10 lg:grid-cols-[0.7fr_1.3fr]">
          <div>
            <h2 className="cond m-0 text-[clamp(64px,8vw,120px)] text-sun">{t("timelineTitle")}</h2>
            <p className="mt-6 mb-0 max-w-[380px] text-[17px] leading-[1.6] text-cream/85">{t("network")}</p>
          </div>
          <ol className="m-0 list-none border-l-2 border-peri p-0">
            {timeline.map((item) => (
              <li key={item.date} className="relative pb-9 pl-8 last:pb-0">
                <span aria-hidden="true" className="absolute top-1.5 -left-[9px] h-4 w-4 rounded-full bg-sun" />
                <p className="cond m-0 text-[26px] text-peri">{item.date}</p>
                <p className="mt-1.5 mb-0 text-[17px] leading-[1.55]">{item.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="bg-sun">
        <div className="mx-auto flex max-w-[1320px] flex-wrap items-center justify-between gap-8 px-5 py-20 sm:px-10">
          <h2 className="m-0 font-alt text-[clamp(34px,4.4vw,60px)] leading-[1.02] font-extrabold">{t("cta")}</h2>
          <div className="flex flex-wrap gap-3">
            <ButtonLink href="/podrzi">{inScript(locale, "Донирај")} →</ButtonLink>
            <ButtonLink href="/konkurs" variant="outline">{inScript(locale, "Пријави идеју")}</ButtonLink>
          </div>
        </div>
      </section>
    </>
  );
}
