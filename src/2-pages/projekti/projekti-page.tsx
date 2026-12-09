import { getLocale, getTranslations } from "next-intl/server";

import { ProjectWall } from "@/src/3-widgets/project-wall";
import { PROJECTS } from "@/src/5-entities/project";
import { projectPhoto } from "@/src/5-entities/project/lib/photo";
import { inScript } from "@/src/6-shared/lib/translit";
import { ButtonLink } from "@/src/6-shared/ui/button";
import { Burst } from "@/src/6-shared/ui/decor";

export async function ProjektiPage() {
  const t = await getTranslations("Projekti");
  const locale = await getLocale();
  const items = inScript(locale, PROJECTS).map((project, index) => ({
    project,
    index,
    photo: projectPhoto(project.image),
  }));

  return (
    <>
      <section className="relative">
        <Burst className="pointer-events-none absolute top-6 right-[8%] w-28 text-orange" />
        <div className="mx-auto grid grid-cols-1 max-w-[1320px] items-end gap-10 px-5 pt-12 pb-16 sm:px-10 lg:grid-cols-[1.4fr_1fr]">
          <div>
            <h1 className="cond m-0 text-[clamp(88px,12vw,180px)] text-peri-ink">{t("title")}</h1>
            <p className="m-0 mt-2 ml-1.5 -rotate-2 font-hand text-[clamp(30px,3vw,40px)]">{t("hand")}</p>
          </div>
          <p className="m-0 max-w-[440px] text-[18px] leading-[1.55] font-medium">{t("lead")}</p>
        </div>
      </section>
      <section className="bg-fog">
        <div className="mx-auto max-w-[1320px] px-5 py-16 sm:px-10 sm:pb-28">
          <ProjectWall items={items} />
        </div>
      </section>
      <section className="bg-sun">
        <div className="mx-auto flex max-w-[1320px] flex-wrap items-center justify-between gap-8 px-5 py-20 sm:px-10">
          <h2 className="m-0 max-w-[760px] font-alt text-[clamp(34px,4.4vw,60px)] leading-[1.02] font-extrabold">{t("nextTitle")}</h2>
          <ButtonLink href="/konkurs">{t("nextCta")} →</ButtonLink>
        </div>
      </section>
    </>
  );
}
