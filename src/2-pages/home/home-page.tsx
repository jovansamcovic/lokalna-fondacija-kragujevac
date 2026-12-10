import Image from "next/image";
import { getLocale, getTranslations } from "next-intl/server";

import { HomeStory, type StoryProject, type StoryRound } from "@/src/3-widgets/home-story";
import { ProjectCard } from "@/src/4-features/project-card";
import { ARCHIVE, CURRENT_COMPETITION } from "@/src/5-entities/competition";
import { FRIENDS } from "@/src/5-entities/friend";
import { PROJECTS } from "@/src/5-entities/project";
import { projectPhoto } from "@/src/5-entities/project/lib/photo";
import { inScript } from "@/src/6-shared/lib/translit";
import { ButtonLink } from "@/src/6-shared/ui/button";

/** Iste boje kao polaroidi bez fotografije (project-card). */
const COLORS = ["bg-peri", "bg-orange", "bg-leaf", "bg-sun"];

/** Projekti na naslovnoj: najnoviji sa fotografijom. */
const FEATURED = ["stazama-zajedno", "bubanjska-cesma", "roditelji-za-skolsko-dvoriste", "pomeri-me"];

/**
 * Naslovna, obično skrolovanje: uvod sa spomenikom i trećim konkursom → prijatelji fondacije
 * → krug solidarnosti (koraci i tegla ×2) → projekti na Google mapi → krug konkursa
 * → izdvojeni projekti (polaroidi) → poziv na donaciju.
 */
export async function HomePage() {
  const t = await getTranslations("Home");
  const common = await getTranslations("Common");
  const locale = await getLocale();
  const list = inScript(locale, PROJECTS);

  const projects: StoryProject[] = list.map((project, index) => ({
    slug: project.slug,
    title: project.title,
    place: project.place,
    area: project.area,
    summary: project.summary,
    competition: project.competition,
    number: String(index + 1).padStart(2, "0"),
    color: COLORS[index % COLORS.length],
    photo: projectPhoto(project.image),
    position: project.position,
  }));

  // Završeni konkursi (od najstarijeg) i tekući, otvoren.
  const rounds: StoryRound[] = [
    ...[...ARCHIVE]
      .sort((a, b) => a.number - b.number)
      .map((round) => ({
        number: round.number,
        supported: round.supported,
        season: inScript(locale, round.season),
        totalRsd: round.totalRsd,
      })),
    { number: CURRENT_COMPETITION.number, open: true },
  ];

  return (
    <>
      <HomeStory
        projects={projects}
        friends={inScript(locale, FRIENDS)}
        rounds={rounds}
        minRsd={CURRENT_COMPETITION.minRsd}
        maxRsd={CURRENT_COMPETITION.maxRsd}
        deadline={CURRENT_COMPETITION.deadline}
        deadlineLabel={inScript(locale, CURRENT_COMPETITION.deadlineLabel)}
      />

      {/* IZDVOJENI PROJEKTI */}
      <section className="bg-fog">
        <div className="mx-auto max-w-[1320px] px-5 py-20 sm:px-10 lg:py-28">
          <div className="mb-14 flex flex-wrap items-end justify-between gap-6">
            <div>
              <h2 className="cond m-0 text-[clamp(44px,8vw,120px)] text-peri-ink">{t("projects.title")}</h2>
              <p className="m-0 mt-2 -rotate-2 font-hand text-[34px]">{t("projects.hand")}</p>
            </div>
            <ButtonLink href="/projekti" variant="outline">
              {t("projects.all")} →
            </ButtonLink>
          </div>
          <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-10 lg:grid-cols-4">
            {FEATURED.map((slug) => {
              const index = list.findIndex((project) => project.slug === slug);
              const project = list[index];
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
      <section className="mx-auto grid max-w-[1320px] grid-cols-1 items-center gap-14 px-5 py-20 sm:px-10 lg:grid-cols-[0.8fr_1.2fr] lg:py-28">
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
          <div className="flex flex-wrap gap-3">
            <ButtonLink href="/podrzi" variant="orange">
              {t("donateBand.cta")} →
            </ButtonLink>
            <ButtonLink href="/konkurs" variant="outline">
              {t("apply")}
            </ButtonLink>
          </div>
        </div>
      </section>
    </>
  );
}
