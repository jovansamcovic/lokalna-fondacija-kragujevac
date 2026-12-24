import { getLocale, getTranslations } from "next-intl/server";

import { CompetitionFacts } from "@/src/4-features/competition-facts";
import { CompetitionSwitch } from "@/src/4-features/competition-switch";
import { ARCHIVE, CURRENT_COMPETITION, isCompetitionOpen } from "@/src/5-entities/competition";
import { ORG } from "@/src/6-shared/config";
import { inScript } from "@/src/6-shared/lib/translit";
import { buttonClass, ButtonLink } from "@/src/6-shared/ui/button";
import { JsonLd } from "@/src/6-shared/ui/json-ld";

const STEP_COLORS = ["text-[#d97a3c]", "text-peri-ink", "text-[#6f9452]", "text-[#c39a1c]"];

export async function KonkursPage() {
  const t = await getTranslations("Konkurs");
  const common = await getTranslations("Common");
  const locale = await getLocale();
  const steps = t.raw("steps") as { title: string; text: string }[];
  const faq = t.raw("faq") as { q: string; a: string }[];
  const open = isCompetitionOpen();
  const infoAhead = new Date().getTime() < new Date(CURRENT_COMPETITION.infoSessionEnds).getTime();
  const fmt = new Intl.NumberFormat("sr-RS");

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faq.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: item.a },
    })),
  };

  return (
    <>
      <JsonLd data={faqJsonLd} />

      {/* UVOD */}
      <section className="ui-sec">
        <div className="ui-wrap grid grid-cols-1 items-center gap-12 lg:grid-cols-[1.1fr_0.9fr] lg:gap-20">
          <div>
            <p className="ui-kicker">{t("kicker")}</p>
            <h1 className="ui-h1">
              <CompetitionSwitch initial={open} open={t("title")} closed={t("closed.title")} />
            </h1>
            <p className="ui-lead">
              <CompetitionSwitch initial={open} open={t("lead")} closed={t("closed.lead")} />
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
              <CompetitionSwitch
                initial={open}
                open={<ButtonLink href={CURRENT_COMPETITION.applyPath}>{t("apply")} →</ButtonLink>}
                closed={<ButtonLink href="/projekti">{t("closed.projects")} →</ButtonLink>}
              />
              <a href="#pitanja" className="font-bold underline underline-offset-4">
                {t("faqTitle")}
              </a>
            </div>
          </div>
          <CompetitionFacts
            title={t("noteTitle")}
            rows={[
              { label: t("who"), text: t("whoText") },
              { label: t("what"), text: t("whatText") },
              { label: t("howMuch"), text: t("howMuchText") },
            ]}
            untilLabel={t("until")}
            deadlineLabel={inScript(locale, CURRENT_COMPETITION.deadlineLabel)}
            deadline={CURRENT_COMPETITION.deadline}
          />
        </div>
      </section>

      {/* KORACI */}
      <section className="ui-sec ui-fog">
        <div className="ui-wrap">
          <h2 className="ui-h2">{t("stepsTitle")}</h2>
          <ol className="m-0 mt-9 grid list-none gap-x-8 gap-y-10 p-0 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((step, index) => (
              <li key={step.title}>
                <span
                  className={`ui-num grid h-12 w-12 place-items-center rounded-[2px] bg-cream text-[22px] shadow-[inset_0_0_0_2.5px_currentColor] ${STEP_COLORS[index % STEP_COLORS.length]}`}
                >
                  0{index + 1}
                </span>
                <h3 className="ui-h3 mt-5 mb-2">{step.title}</h3>
                <p className="m-0 text-[15px] leading-[1.6] text-indigo-700">{step.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* PRIJAVA PREKO SAJTA + INFO SESIJA */}
      <section className="ui-sec">
        <div className="ui-wrap grid grid-cols-1 gap-5 lg:grid-cols-2">
          <CompetitionSwitch
            initial={open}
            open={
              <div className="flex flex-col items-start rounded-[2px] bg-sun p-7 sm:p-9">
                <p className="ui-kicker !text-indigo">{common("competition", { number: CURRENT_COMPETITION.number })}</p>
                <h2 className="ui-h2">{t("applyCard.title")}</h2>
                <p className="mt-3 mb-8 max-w-[32em] text-[16px] leading-[1.6] font-medium">{t("applyCard.text")}</p>
                <ButtonLink href={CURRENT_COMPETITION.applyPath} className="mt-auto">
                  {t("applyCard.cta")} →
                </ButtonLink>
              </div>
            }
            closed={
              <div className="flex flex-col items-start rounded-[2px] bg-sun p-7 sm:p-9">
                <p className="ui-kicker !text-indigo">{common("competition", { number: CURRENT_COMPETITION.number })}</p>
                <h2 className="ui-h2">{t("closed.title")}</h2>
                <a href={ORG.instagram} target="_blank" rel="noopener" className={buttonClass("dark", "mt-8")}>
                  {t("closed.follow")} ↗
                </a>
              </div>
            }
          />
          {/* Najava info sesije dok ne prođe; posle toga poziv da se pitanje pošalje mejlom. */}
          <div className="flex flex-col items-start rounded-[2px] bg-peri p-7 sm:p-9">
            {infoAhead ? (
              <>
                <h2 className="ui-h2">{t("info.title")}</h2>
                <p className="mt-3 mb-8 max-w-[32em] text-[16px] leading-[1.6] font-medium">
                  {t("info.text", { date: inScript(locale, CURRENT_COMPETITION.infoSession) })}
                </p>
                <a href={ORG.instagram} target="_blank" rel="noopener" className="mt-auto font-bold">
                  {t("info.cta")} ↗
                </a>
              </>
            ) : (
              <>
                <p className="ui-kicker !text-indigo">{ORG.email}</p>
                <h2 className="ui-h2">{t("info.ask")}</h2>
                <CompetitionSwitch
                  initial={open}
                  open={<p className="mt-3 mb-8 max-w-[32em] text-[16px] leading-[1.6] font-medium">{t("info.askText")}</p>}
                  closed={<span className="block h-8" />}
                />
                <a href={`mailto:${ORG.email}`} className={buttonClass("sun", "mt-auto")}>
                  {ORG.email}
                </a>
              </>
            )}
          </div>
        </div>
      </section>

      {/* ČESTA PITANJA */}
      <section id="pitanja" className="ui-sec ui-fog scroll-mt-20">
        <div className="ui-wrap grid grid-cols-1 gap-10 lg:grid-cols-[0.6fr_1.4fr] lg:gap-20">
          <h2 className="ui-h2">{t("faqTitle")}</h2>
          <div className="flex flex-col gap-2.5">
            {faq.map((item, index) => (
              <details key={item.q} open={index === 0} className="rounded-[2px] bg-cream">
                <summary className="flex min-h-11 items-center justify-between gap-5 px-6 py-4 text-[16px] font-semibold">
                  {item.q}
                  <span
                    aria-hidden="true"
                    className="faq-sign grid h-8 w-8 shrink-0 place-items-center text-[24px] transition-transform"
                  >
                    +
                  </span>
                </summary>
                <p className="m-0 px-6 pb-6 text-[16px] leading-[1.65] text-indigo-700">{item.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* PRETHODNI KONKURSI */}
      <section className="ui-sec">
        <div className="ui-wrap">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <h2 className="ui-h2">{t("archiveTitle")}</h2>
            <ButtonLink href="/projekti" variant="outline">
              {inScript(locale, "Погледај пројекте")} →
            </ButtonLink>
          </div>
          <div className="mt-10 grid gap-4 sm:grid-cols-2">
            {ARCHIVE.map((item, index) => (
              <div key={item.number} className="ui-card flex items-center gap-6">
                <span
                  className={`ui-num grid h-20 w-20 shrink-0 place-items-center rounded-[2px] text-[38px] ${index === 0 ? "bg-leaf" : "bg-orange"}`}
                >
                  {item.supported}
                </span>
                <div>
                  <p className="m-0 font-alt text-[17px] font-bold">{common("competition", { number: item.number })}</p>
                  <p className="m-0 mt-1 text-[15px] font-semibold">
                    {t("archiveSupported")} · {fmt.format(item.totalRsd)} {t("archiveFund")}
                  </p>
                  <p className="m-0 mt-1 text-[13px] text-indigo-700">{inScript(locale, item.period)}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
