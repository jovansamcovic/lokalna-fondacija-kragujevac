import { getLocale, getTranslations } from "next-intl/server";

import { Link } from "@/src/i18n/navigation";
import { ProjectCard } from "@/src/4-features/project-card";
import { getProjects, summarize } from "@/src/5-entities/project/api/projects";
import { inScript } from "@/src/6-shared/lib/translit";

/** Tri najnovija projekta koji imaju fotografiju, najnoviji prvi. Bez njih se deo stranice ne prikazuje. */
export async function LatestProjects({ title }: { title: string }) {
  const t = await getTranslations("Projekti");
  const locale = await getLocale();
  const items = inScript(locale, await getProjects())
    .map((project, index) => ({ project: summarize(project), number: String(index + 1).padStart(2, "0") }))
    .filter(({ project }) => project.photo || project.photoMobile)
    .slice(-3)
    .reverse();
  if (items.length === 0) return null;

  return (
    <section className="ui-sec">
      <div className="ui-wrap">
        <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-2">
          <div>
            <p className="ui-kicker">{t("latest")}</p>
            <h2 className="ui-h2">{title}</h2>
          </div>
          <Link href="/projekti" className="flex min-h-11 items-center text-[15px] font-semibold">
            {t("back")} →
          </Link>
        </div>
        <ul className="m-0 mt-8 grid list-none grid-cols-1 gap-x-6 gap-y-8 p-0 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <li key={item.project.slug} className="sm:max-lg:last:hidden">
              <ProjectCard project={item.project} number={item.number} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
