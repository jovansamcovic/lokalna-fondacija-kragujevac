import { getLocale } from "next-intl/server";

import { HomeStory, type StoryProject, type StoryRound } from "@/src/3-widgets/home-story";
import { ARCHIVE, CURRENT_COMPETITION } from "@/src/5-entities/competition";
import { FRIENDS } from "@/src/5-entities/friend";
import { PROJECTS } from "@/src/5-entities/project";
import { projectPhoto } from "@/src/5-entities/project/lib/photo";
import { ORG } from "@/src/6-shared/config";
import { inScript } from "@/src/6-shared/lib/translit";

/** Iste boje kao polaroidi bez fotografije (project-card). */
const COLORS = ["bg-peri", "bg-orange", "bg-leaf", "bg-sun"];

/**
 * Naslovna kao tura bez skrola, u šest stanica: ideja → ti doniraš → ×2 → projekti na mapi
 * → krug solidarnosti (ogrlica projekata po konkursima) → tvoj red. Kroz stanice vodi strelica na ivici ekrana.
 */
export async function HomePage() {
  const locale = await getLocale();

  const projects: StoryProject[] = inScript(locale, PROJECTS).map((project, index) => ({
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

  const deadlineLabel = inScript(locale, CURRENT_COMPETITION.deadlineLabel);

  return (
    <HomeStory
      projects={projects}
      friends={inScript(locale, FRIENDS)}
      rounds={rounds}
      minRsd={CURRENT_COMPETITION.minRsd}
      maxRsd={CURRENT_COMPETITION.maxRsd}
      deadline={CURRENT_COMPETITION.deadline}
      deadlineLabel={deadlineLabel}
      email={ORG.email}
    />
  );
}
