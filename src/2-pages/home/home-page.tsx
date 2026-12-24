import { getLocale } from "next-intl/server";

import { HomeStory, type StoryProject, type StoryRound } from "@/src/3-widgets/home-story";
import { ARCHIVE, CURRENT_COMPETITION, isCompetitionOpen } from "@/src/5-entities/competition";
import { FRIENDS } from "@/src/5-entities/friend";
import { getProjects } from "@/src/5-entities/project/api/projects";
import { inScript } from "@/src/6-shared/lib/translit";

/** Iste boje kao polaroidi bez fotografije (project-card). */
const COLORS = ["bg-peri", "bg-orange", "bg-leaf", "bg-sun"];

/**
 * Naslovna kao čist tok bez skrolovanja, u sedam koraka: početak (spomenik) → ti doniraš
 * → udvostručeno → ideje na Google mapi → dosad (zrna po konkursima) → tvoj red → kontakt.
 */
export async function HomePage() {
  const locale = await getLocale();
  const list = inScript(locale, await getProjects());

  const projects: StoryProject[] = list.map((project, index) => ({
    slug: project.slug,
    title: project.title,
    place: project.place,
    area: project.area,
    summary: project.summary,
    competition: project.competition,
    number: String(index + 1).padStart(2, "0"),
    color: COLORS[index % COLORS.length],
    photo: project.photo?.url ?? null,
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
    <HomeStory
      projects={projects}
      friends={inScript(locale, FRIENDS)}
      rounds={rounds}
      openAtBuild={isCompetitionOpen()}
      minRsd={CURRENT_COMPETITION.minRsd}
      maxRsd={CURRENT_COMPETITION.maxRsd}
      deadline={CURRENT_COMPETITION.deadline}
      deadlineLabel={inScript(locale, CURRENT_COMPETITION.deadlineLabel)}
    />
  );
}
