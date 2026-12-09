import Image from "next/image";
import { getLocale, getTranslations } from "next-intl/server";

import { ProjectCard } from "@/src/4-features/project-card";
import { CompetitionNote } from "@/src/4-features/competition-note";
import { CURRENT_COMPETITION } from "@/src/5-entities/competition";
import { PROJECTS } from "@/src/5-entities/project";
import { projectPhoto } from "@/src/5-entities/project/lib/photo";
import { inScript } from "@/src/6-shared/lib/translit";
import { ButtonLink } from "@/src/6-shared/ui/button";
import { Blob, Burst, Chevrons, Flower } from "@/src/6-shared/ui/decor";

/** Projekti na naslovnoj: najnoviji sa fotografijom. */
const FEATURED = ["stazama-zajedno", "bubanjska-cesma", "roditelji-za-skolsko-dvoriste", "pomeri-me"];

export async function HomePage() {
  const t = await getTranslations("Home");
  const common = await getTranslations("Common");
  const locale = await getLocale();
  const projects = inScript(locale, PROJECTS);
  const steps = t.raw("how.steps") as { title: string; text: string }[];
  const fmt = new Intl.NumberFormat("sr-RS");

  return (
    <>
      {/* HERO */}
      <section className="relative overflow-hidden">
        <Blob className="pointer-events-none absolute -top-10 -right-40 w-[900px] max-w-none text-sun max-lg:top-auto max-lg:-bottom-40 max-lg:w-[620px]" />
        <Flower className="pointer-events-none absolute top-8 right-[6%] w-20 text-peri sm:w-24" />
        <div className="relative mx-auto grid grid-cols-1 max-w-[1320px] items-center gap-14 px-5 pt-10 pb-24 sm:px-10 lg:grid-cols-[1.15fr_0.85fr]">
          <div>
            <p className="cond m-0 mb-6 flex items-center gap-3 text-[22px] tracking-[0.06em] text-peri-ink">
              <Chevrons className="w-20" />
              {t("kicker")}
            </p>
            <h1 className="m-0 font-alt text-[clamp(44px,6vw,88px)] leading-[0.98] font-extrabold tracking-[-0.02em]">
              {t("title")}
            </h1>
            <p className="mt-7 mb-0 max-w-[540px] text-[20px] leading-[1.55] font-medium">{t("lead")}</p>
            <div className="mt-9 flex flex-wrap gap-3">
              <ButtonLink href="/konkurs">{t("apply")} →</ButtonLink>
              <ButtonLink href="/podrzi" variant="outline">
                {t("donate")}
              </ButtonLink>
            </div>
          </div>
          <CompetitionNote
            title={t("noteTitle")}
            rows={[
              { tag: t("noteRows.who"), color: "bg-leaf", text: t("noteRows.whoText") },
              { tag: t("noteRows.how"), color: "bg-orange", text: t("noteRows.howText") },
            ]}
            untilTag={t("noteRows.until")}
            deadlineLabel={inScript(locale, CURRENT_COMPETITION.deadlineLabel)}
            deadline={CURRENT_COMPETITION.deadline}
          />
        </div>
      </section>

      {/* BROJKE */}
      <section className="bg-fog" aria-labelledby="brojke">
        <div className="mx-auto max-w-[1320px] px-5 py-20 sm:px-10">
          <h2 id="brojke" className="sr-only">{t("stats.title")}</h2>
          <dl className="m-0 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { value: "15", label: t("stats.projects"), color: "bg-orange" },
              { value: "3", label: t("stats.competitions"), color: "bg-leaf" },
              { value: fmt.format(CURRENT_COMPETITION.totalRsd), label: t("stats.fund"), color: "bg-sun" },
              { value: "×2", label: t("stats.double"), color: "bg-peri" },
            ].map((stat) => (
              <div key={stat.label} className={`${stat.color} flex flex-col-reverse justify-end rounded-[24px] p-7`}>
                <dt className="mt-3 text-[16px] font-semibold">{stat.label}</dt>
                <dd className="cond m-0 text-[clamp(44px,6vw,84px)]">{stat.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* KRUG */}
      <section className="mx-auto max-w-[1320px] px-5 py-24 sm:px-10">
        <div className="mb-14 flex flex-wrap items-center gap-x-10 gap-y-4">
          <h2 className="cond m-0 text-[clamp(44px,8vw,120px)] text-peri-ink">{t("how.title")}</h2>
          <Burst className="w-20 text-orange" />
        </div>
        <ol className="m-0 grid list-none gap-6 p-0 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((step, index) => (
            <li key={step.title} className="rounded-[24px] bg-white/70 p-7">
              <span className={`cond text-[72px] ${["text-[#d97a3c]", "text-peri-ink", "text-[#6f9452]", "text-[#c39a1c]"][index]}`}>
                0{index + 1}
              </span>
              <h3 className="mt-4 mb-2 font-alt text-[22px] leading-tight font-extrabold">{step.title}</h3>
              <p className="m-0 text-[16px] leading-[1.55]">{step.text}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* PROJEKTI */}
      <section className="bg-fog">
        <div className="mx-auto max-w-[1320px] px-5 py-24 sm:px-10">
          <div className="mb-14 flex flex-wrap items-end justify-between gap-6">
            <div>
              <h2 className="cond m-0 text-[clamp(44px,8vw,120px)] text-peri-ink">{t("projects.title")}</h2>
              <p className="m-0 mt-2 -rotate-2 font-hand text-[34px]">{t("projects.hand")}</p>
            </div>
            <ButtonLink href="/projekti" variant="outline">
              {t("projects.all")} →
            </ButtonLink>
          </div>
          <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4">
            {FEATURED.map((slug) => {
              const index = projects.findIndex((project) => project.slug === slug);
              const project = projects[index];
              return (
                <ProjectCard
                  key={slug}
                  project={project}
                  index={index}
                  photo={projectPhoto(project.image)}
                  competitionLabel={common("competition", { number: project.competition })}
                />
              );
            })}
          </div>
        </div>
      </section>

      {/* DONIRAJ */}
      <section className="mx-auto grid grid-cols-1 max-w-[1320px] items-center gap-14 px-5 py-24 sm:px-10 lg:grid-cols-[0.8fr_1.2fr]">
        <figure className="relative m-0 mx-auto w-full max-w-[380px] -rotate-3 bg-white p-4 pb-14 shadow-[0_20px_34px_-20px_rgba(36,22,110,0.55)]">
          <Image
            src="/brand/plakat-sara-elzik.webp"
            alt={inScript(locale, "Илустрација Крагујевца, Сара Елзик за Локалну фондацију Крагујевац")}
            width={720}
            height={926}
            sizes="380px"
            className="h-auto w-full"
          />
          <figcaption className="absolute bottom-3 left-5 font-hand text-[26px]">{inScript(locale, "наш град, наша идеја")}</figcaption>
        </figure>
        <div>
          <h2 className="m-0 font-alt text-[clamp(38px,4.6vw,64px)] leading-[1.02] font-extrabold">{t("donateBand.title")}</h2>
          <p className="mt-5 mb-8 max-w-[520px] text-[19px] font-medium">{t("donateBand.text")}</p>
          <ButtonLink href="/podrzi" variant="orange">
            {t("donateBand.cta")} →
          </ButtonLink>
        </div>
      </section>
    </>
  );
}
