import { getLocale, getTranslations } from "next-intl/server";

import { CompetitionFacts } from "@/src/4-features/competition-facts";
import { ARCHIVE, CURRENT_COMPETITION, documentHref } from "@/src/5-entities/competition";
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
  const docs = inScript(locale, CURRENT_COMPETITION.documents);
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
            <h1 className="ui-h1">{t("title")}</h1>
            <p className="ui-lead">{t("lead")}</p>
            <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-3">
              <a href={`mailto:${CURRENT_COMPETITION.applyEmail}`} className={buttonClass("dark")}>
                {t("apply")} →
              </a>
              <a href="#dokumenta" className="font-bold underline underline-offset-4">
                {t("docs")}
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
          <ol className="m-0 mt-12 grid list-none gap-x-8 gap-y-10 p-0 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((step, index) => (
              <li key={step.title}>
                <span
                  className={`ui-num grid h-16 w-16 place-items-center rounded-full bg-cream text-[30px] shadow-[inset_0_0_0_2.5px_currentColor] ${STEP_COLORS[index % STEP_COLORS.length]}`}
                >
                  0{index + 1}
                </span>
                <h3 className="ui-h3 mt-5 mb-2">{step.title}</h3>
                <p className="m-0 text-[16px] leading-[1.6] text-indigo-700">{step.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* DOKUMENTA */}
      <section id="dokumenta" className="ui-sec scroll-mt-20">
        <div className="ui-wrap grid grid-cols-1 gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:gap-20">
          <div>
            <h2 className="ui-h2">{t("docsTitle")}</h2>
            <p className="ui-lead">{t("docsHand")}</p>
            <div className="mt-10 rounded-[28px] bg-peri p-7 sm:p-8">
              <p className="ui-kicker text-indigo">{t("info.title")}</p>
              <p className="m-0 text-[17px] leading-[1.55] font-semibold">
                {t("info.text", { date: inScript(locale, CURRENT_COMPETITION.infoSession) })}
              </p>
              <a href={ORG.instagram} target="_blank" rel="noopener" className="mt-4 inline-block font-extrabold">
                {t("info.cta")} →
              </a>
            </div>
          </div>
          <ul className="m-0 grid list-none content-start gap-3 p-0">
            {docs.map((doc, index) => (
              <li key={doc.file}>
                <a
                  href={documentHref(CURRENT_COMPETITION.documents[index].file)}
                  download
                  className="ui-card flex items-center justify-between gap-4 !py-5 no-underline transition-transform hover:-translate-y-0.5"
                >
                  <span>
                    <span className="block text-[12px] font-extrabold tracking-[0.12em] text-peri-ink">DOCX</span>
                    <span className="mt-1 block font-alt text-[18px] leading-tight font-extrabold">{doc.label}</span>
                  </span>
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-fog" aria-hidden="true">
                    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
                      <path d="M12 4v12m0 0l-5-5m5 5l5-5M5 20h14" />
                    </svg>
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ČESTA PITANJA */}
      <section className="ui-sec ui-fog">
        <div className="ui-wrap grid grid-cols-1 gap-10 lg:grid-cols-[0.6fr_1.4fr] lg:gap-20">
          <h2 className="ui-h2">{t("faqTitle")}</h2>
          <div className="flex flex-col gap-2.5">
            {faq.map((item, index) => (
              <details key={item.q} open={index === 0} className="rounded-[22px] bg-cream">
                <summary className="flex min-h-11 items-center justify-between gap-5 px-6 py-5 text-[18px] font-bold">
                  {item.q}
                  <span
                    aria-hidden="true"
                    className="faq-sign grid h-8 w-8 shrink-0 place-items-center rounded-full shadow-[inset_0_0_0_1.5px_rgba(36,22,110,0.25)] text-[20px] transition-transform"
                  >
                    +
                  </span>
                </summary>
                <p className="m-0 px-6 pb-6 text-[17px] leading-[1.65] text-indigo-700">{item.a}</p>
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
                  className={`ui-num grid h-24 w-24 shrink-0 place-items-center rounded-full text-[48px] ${index === 0 ? "bg-leaf" : "bg-orange"}`}
                >
                  {item.supported}
                </span>
                <div>
                  <p className="m-0 font-alt text-[19px] font-extrabold">{common("competition", { number: item.number })}</p>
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
