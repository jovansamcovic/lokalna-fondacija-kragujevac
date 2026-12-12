import Image from "next/image";

import { Link } from "@/src/i18n/navigation";
import type { ProjectSummary } from "@/src/5-entities/project";

const COLORS = ["bg-peri", "bg-orange", "bg-leaf", "bg-sun"];

type Props = {
  project: ProjectSummary;
  index: number;
  photo: string | null;
  competitionLabel: string;
  headingLevel?: "h2" | "h3";
};

/** Kartica projekta: fotografija (ili boja i broj), naziv i mesto. Čisto, bez dekora. */
export function ProjectCard({ project, index, photo, competitionLabel, headingLevel = "h3" }: Props) {
  const Heading = headingLevel;
  const number = String(index + 1).padStart(2, "0");

  return (
    <Link href={`/projekti/${project.slug}`} className="group block text-indigo no-underline">
      <span className={`relative grid aspect-[4/3] w-full place-items-center overflow-hidden rounded-[24px] ${COLORS[index % COLORS.length]}`}>
        {photo ? (
          <Image
            src={photo}
            alt=""
            fill
            sizes="(min-width: 1024px) 280px, (min-width: 640px) 45vw, 90vw"
            className="object-cover transition-transform duration-500 group-hover:scale-[1.04]"
          />
        ) : (
          <span className="ui-num text-[64px] text-indigo/90 transition-transform duration-500 group-hover:scale-110 sm:text-[80px]" aria-hidden="true">
            {number}
          </span>
        )}
        <span className="absolute bottom-3 left-3 rounded-full bg-cream px-2.5 py-1 text-[12px] font-extrabold">{competitionLabel}</span>
      </span>
      <Heading className="m-0 mt-3.5 font-alt text-[17px] leading-tight font-extrabold sm:text-[19px]">{project.title}</Heading>
      <span className="mt-1 block text-[13px] font-semibold text-indigo-700">
        {project.place} · {project.area}
      </span>
    </Link>
  );
}
