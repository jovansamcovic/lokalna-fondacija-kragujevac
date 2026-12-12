import { getLocale, getTranslations } from "next-intl/server";

import { ProjectWall } from "@/src/3-widgets/project-wall";
import { getProjects, summarize } from "@/src/5-entities/project/api/projects";
import { inScript } from "@/src/6-shared/lib/translit";
import { ButtonLink } from "@/src/6-shared/ui/button";

export async function ProjektiPage() {
  const t = await getTranslations("Projekti");
  const locale = await getLocale();
  const items = inScript(locale, await getProjects()).map((project, index) => ({
    project: summarize(project),
    index,
    photo: project.photo?.url ?? null,
  }));

  return (
    <>
      <section className="ui-sec !pb-10">
        <div className="ui-wrap">
          <p className="ui-kicker">{t("hand", { count: items.length })}</p>
          <h1 className="ui-h1">{t("title")}</h1>
          <p className="ui-lead">{t("lead")}</p>
        </div>
      </section>

      <section className="pb-[clamp(56px,9vw,112px)]">
        <div className="ui-wrap">
          <ProjectWall items={items} />
        </div>
      </section>

      <section className="pb-[clamp(56px,9vw,112px)]">
        <div className="ui-wrap">
          <div className="flex flex-wrap items-center justify-between gap-6 rounded-[32px] bg-sun p-8 sm:p-12">
            <h2 className="ui-h2 max-w-[640px]">{t("nextTitle")}</h2>
            <ButtonLink href="/konkurs">{t("nextCta")} →</ButtonLink>
          </div>
        </div>
      </section>
    </>
  );
}
