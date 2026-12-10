import { getLocale, getTranslations } from "next-intl/server";

import { HomeStory, type StoryProject, type StoryRound } from "@/src/3-widgets/home-story";
import { CompetitionNote } from "@/src/4-features/competition-note";
import { ARCHIVE, CURRENT_COMPETITION } from "@/src/5-entities/competition";
import { FRIENDS } from "@/src/5-entities/friend";
import { PROJECTS } from "@/src/5-entities/project";
import { projectPhoto } from "@/src/5-entities/project/lib/photo";
import { inScript } from "@/src/6-shared/lib/translit";

/** Iste boje kao polaroidi bez fotografije (project-card). */
const COLORS = ["bg-peri", "bg-orange", "bg-leaf", "bg-sun"];

/**
 * Naslovna kao priča u šest segmenata: ideja → ti doniraš → ×2 → projekti na mapi
 * → krug solidarnosti (ogrlica projekata po konkursima) → tvoj red. Kroz segmente se lista jedan po jedan.
 */
export async function HomePage() {
  const t = await getTranslations("Home");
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
      note={
        <CompetitionNote
          title={t("noteTitle")}
          rows={[
            { tag: t("noteRows.who"), color: "bg-leaf", text: t("noteRows.whoText") },
            { tag: t("noteRows.how"), color: "bg-orange", text: t("noteRows.howText") },
          ]}
          untilTag={t("noteRows.until")}
          deadlineLabel={deadlineLabel}
          deadline={CURRENT_COMPETITION.deadline}
        />
      }
    />
  );
}
