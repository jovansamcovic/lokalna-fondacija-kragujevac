import { getLocale, getTranslations } from "next-intl/server";

import { CompetitionSwitch } from "@/src/4-features/competition-switch";
import { isCompetitionOpen } from "@/src/5-entities/competition";
import { ProjectWall } from "@/src/3-widgets/project-wall";
import { getProjects, summarize } from "@/src/5-entities/project/api/projects";
import { inScript } from "@/src/6-shared/lib/translit";
import { ButtonLink } from "@/src/6-shared/ui/button";

/** Lista projekata: fokus na fotografijama, naslov stranice diskretan. */
export async function ProjektiPage() {
  const t = await getTranslations("Projekti");
  const locale = await getLocale();
  const items = inScript(locale, await getProjects()).map((project, index) => ({
    project: summarize(project),
    index,
  }));

  return (
    <>
      <section className="px-3 pb-[clamp(64px,9vw,120px)] sm:px-6 lg:px-10">
        <ProjectWall items={items} />
      </section>

      <section className="pb-[clamp(56px,9vw,112px)]">
        <div className="ui-wrap">
          <div className="flex flex-wrap items-center justify-between gap-6 rounded-[2px] bg-sun p-8 sm:p-10">
            <h2 className="ui-h2 max-w-[640px]">{t("nextTitle")}</h2>
            <ButtonLink href="/konkurs">
              <CompetitionSwitch initial={isCompetitionOpen()} open={t("nextCta")} closed={t("nextCtaClosed")} /> →
            </ButtonLink>
          </div>
        </div>
      </section>
    </>
  );
}
