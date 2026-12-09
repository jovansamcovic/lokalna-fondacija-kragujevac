import { getLocale, getTranslations } from "next-intl/server";

import { CompetitionNote } from "@/src/4-features/competition-note";
import { ARCHIVE, CURRENT_COMPETITION, documentHref } from "@/src/5-entities/competition";
import { ORG } from "@/src/6-shared/config";
import { inScript } from "@/src/6-shared/lib/translit";
import { buttonClass, ButtonLink } from "@/src/6-shared/ui/button";
import { Blob, Chevrons, Flower } from "@/src/6-shared/ui/decor";
import { JsonLd } from "@/src/6-shared/ui/json-ld";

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

      <section className="relative overflow-hidden">
        <Blob className="pointer-events-none absolute -top-10 -right-40 w-[900px] max-w-none text-sun max-lg:top-auto max-lg:-bottom-40 max-lg:w-[620px]" />
        <Flower className="pointer-events-none absolute top-8 right-[6%] w-20 text-peri sm:w-24" />
        <div className="relative mx-auto grid grid-cols-1 max-w-[1320px] items-center gap-14 px-5 pt-10 pb-24 sm:px-10 lg:grid-cols-[1.1fr_0.9fr]">
          <div>
            <p className="cond m-0 mb-6 flex items-center gap-3 text-[22px] tracking-[0.06em] text-peri-ink">
              <Chevrons className="w-20" />
              {t("kicker")}
            </p>
            <h1 className="m-0 font-alt text-[clamp(48px,6.4vw,96px)] leading-[0.98] font-extrabold tracking-[-0.02em]">
              {t("title")}
            </h1>
            <p className="mt-7 mb-0 max-w-[560px] text-[20px] leading-[1.55] font-medium">{t("lead")}</p>
            <div className="mt-9 flex flex-wrap gap-3">
              <a href={`mailto:${CURRENT_COMPETITION.applyEmail}`} className={buttonClass("dark")}>
                {t("apply")} →
              </a>
              <a href="#dokumenta" className={buttonClass("outline")}>
                {t("docs")}
              </a>
            </div>
          </div>
          <CompetitionNote
            title={t("noteTitle")}
            rows={[
              { tag: t("who"), color: "bg-leaf", text: t("whoText") },
              { tag: t("what"), color: "bg-peri", text: t("whatText") },
              { tag: t("howMuch"), color: "bg-orange", text: t("howMuchText") },
            ]}
            untilTag={t("until")}
            deadlineLabel={inScript(locale, CURRENT_COMPETITION.deadlineLabel)}
            deadline={CURRENT_COMPETITION.deadline}
          />
        </div>
      </section>

      <section className="bg-fog">
        <div className="mx-auto max-w-[1320px] px-5 py-24 sm:px-10">
          <h2 className="cond m-0 mb-14 text-[clamp(44px,8vw,120px)] text-peri-ink">{t("stepsTitle")}</h2>
          <ol className="m-0 grid list-none gap-6 p-0 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((step, index) => (
              <li key={step.title} className="rounded-[24px] bg-cream p-7">
                <span className={`cond text-[72px] ${["text-[#d97a3c]", "text-peri-ink", "text-[#6f9452]", "text-[#c39a1c]"][index]}`}>
                  0{index + 1}
                </span>
                <h3 className="mt-4 mb-2 font-alt text-[22px] leading-tight font-extrabold">{step.title}</h3>
                <p className="m-0 text-[16px] leading-[1.55]">{step.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section id="dokumenta" className="mx-auto grid grid-cols-1 max-w-[1320px] scroll-mt-24 gap-14 px-5 py-24 sm:px-10 lg:grid-cols-[0.8fr_1.2fr]">
        <div>
          <h2 className="m-0 font-alt text-[clamp(38px,4.6vw,60px)] leading-[1.02] font-extrabold">{t("docsTitle")}</h2>
          <p className="mt-3 mb-0 -rotate-2 font-hand text-[32px] text-peri-ink">{t("docsHand")}</p>
          <div className="mt-10 rounded-[28px] bg-peri p-7">
            <h3 className="cond m-0 text-[40px] text-cream">{t("info.title")}</h3>
            <p className="mt-3 mb-5 text-[17px] font-semibold">
              {t("info.text", { date: inScript(locale, CURRENT_COMPETITION.infoSession) })}
            </p>
            <a href={ORG.instagram} target="_blank" rel="noopener" className="font-bold">
              {t("info.cta")} →
            </a>
          </div>
        </div>
        <ul className="m-0 grid list-none content-start gap-4 p-0 sm:grid-cols-2">
          {docs.map((doc, index) => (
            <li key={doc.file}>
              <a
                href={documentHref(CURRENT_COMPETITION.documents[index].file)}
                download
                className="flex min-h-[150px] flex-col justify-between rounded-[24px] bg-white p-6 no-underline transition-transform hover:-rotate-1"
              >
                <span className={`tag self-start ${["bg-sun", "bg-orange", "bg-leaf", "bg-peri"][index]}`}>DOCX</span>
                <span className="mt-6 flex items-end justify-between gap-4 font-alt text-[21px] leading-tight font-extrabold">
                  {doc.label}
                  <svg aria-hidden="true" viewBox="0 0 24 24" className="h-7 w-7 shrink-0" fill="none" stroke="currentColor" strokeWidth="2.2">
                    <path d="M12 4v12m0 0l-5-5m5 5l5-5M5 20h14" />
                  </svg>
                </span>
              </a>
            </li>
          ))}
        </ul>
      </section>

      <section className="bg-peri">
        <div className="mx-auto grid grid-cols-1 max-w-[1320px] gap-12 px-5 py-24 sm:px-10 lg:grid-cols-[0.6fr_1.4fr]">
          <h2 className="cond m-0 text-[clamp(64px,7vw,104px)] text-cream">{t("faqTitle")}</h2>
          <div className="flex flex-col gap-2.5">
            {faq.map((item, index) => (
              <details key={item.q} open={index === 0} className="rounded-[20px] bg-cream">
                <summary className="flex min-h-11 items-center justify-between gap-5 px-6 py-5 text-[19px] font-bold">
                  {item.q}
                  <span aria-hidden="true" className="faq-sign grid h-9 w-9 shrink-0 place-items-center rounded-full bg-sun text-[24px] transition-transform">
                    +
                  </span>
                </summary>
                <p className="m-0 px-6 pb-6 text-[17px] leading-[1.6]">{item.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1320px] px-5 py-24 sm:px-10">
        <div className="mb-12 flex flex-wrap items-end justify-between gap-6">
          <h2 className="m-0 font-alt text-[clamp(38px,4.6vw,60px)] leading-[1.02] font-extrabold">{t("archiveTitle")}</h2>
          <ButtonLink href="/projekti" variant="outline">
            {inScript(locale, "Погледај пројекте")} →
          </ButtonLink>
        </div>
        <div className="flex flex-wrap justify-center gap-10">
          {ARCHIVE.map((item, index) => (
            <div
              key={item.number}
              className={[
                "grid h-[260px] w-[260px] place-items-center rounded-full p-8 text-center",
                index === 0 ? "rotate-6 bg-leaf" : "-rotate-6 bg-orange",
              ].join(" ")}
            >
              <div>
                <p className="m-0 font-alt text-[17px] font-extrabold">{common("competition", { number: item.number })}</p>
                <p className="cond m-0 my-2 text-[96px]">{item.supported}</p>
                <p className="m-0 text-[15px] font-semibold">
                  {t("archiveSupported")} · {fmt.format(item.totalRsd)} {t("archiveFund")}
                </p>
                <p className="m-0 mt-1 text-[13px]">{inScript(locale, item.period)}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
