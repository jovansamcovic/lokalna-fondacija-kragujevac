import { getLocale } from "next-intl/server";

import { MapExplorer, type MapProject } from "@/src/3-widgets/map-explorer";
import { getProjects } from "@/src/5-entities/project/api/projects";
import { inScript } from "@/src/6-shared/lib/translit";

/** Iste boje tačaka kao na početnoj. */
const COLORS = ["bg-peri", "bg-orange", "bg-leaf", "bg-sun"];

/** Mapa svih projekata preko celog ekrana. */
export async function MapaPage() {
  const locale = await getLocale();
  const list = inScript(locale, await getProjects());

  const projects: MapProject[] = list.map((project, index) => ({
    slug: project.slug,
    title: project.title,
    place: project.place,
    area: project.area,
    summary: project.summary,
    competition: project.competition,
    number: String(index + 1).padStart(2, "0"),
    color: COLORS[index % COLORS.length],
    photo: project.photo?.url ?? null,
    photoMobile: project.photoMobile?.url ?? null,
    position: project.position,
  }));

  return <MapExplorer projects={projects} />;
}
