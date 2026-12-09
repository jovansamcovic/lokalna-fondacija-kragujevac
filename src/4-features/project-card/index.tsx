import Image from "next/image";

import { Link } from "@/src/i18n/navigation";
import type { Project } from "@/src/5-entities/project";

const COLORS = ["bg-peri", "bg-orange", "bg-leaf", "bg-sun"];
const TILT = ["-rotate-[2.5deg]", "rotate-[1.5deg]", "-rotate-1", "rotate-[2deg]", "-rotate-[1.8deg]", "rotate-1"];

type Props = {
  project: Project;
  index: number;
  photo: string | null;
  competitionLabel: string;
  headingLevel?: "h2" | "h3";
};

/** Polaroid sa fotografijom projekta i rukom pisanim natpisom. */
export function ProjectCard({ project, index, photo, competitionLabel, headingLevel = "h3" }: Props) {
  const Heading = headingLevel;
  const number = String(index + 1).padStart(2, "0");

  return (
    <Link
      href={`/projekti/${project.slug}`}
      className={[
        "group flex flex-col bg-white p-3.5 pb-5 text-indigo no-underline shadow-[0_14px_24px_-16px_rgba(36,22,110,0.5)] transition-transform duration-200 hover:z-10 hover:scale-[1.03] hover:rotate-0",
        TILT[index % TILT.length],
      ].join(" ")}
    >
      <span className={`relative grid aspect-square w-full place-items-center overflow-hidden ${COLORS[index % COLORS.length]}`}>
        {photo ? (
          <Image
            src={photo}
            alt=""
            fill
            sizes="(min-width: 1024px) 300px, (min-width: 640px) 45vw, 90vw"
            className="object-cover"
          />
        ) : (
          <span className="cond text-[56px] text-indigo/90 sm:text-[88px]" aria-hidden="true">
            {number}
          </span>
        )}
        <span className="absolute bottom-2.5 left-3 bg-cream px-2 py-1 font-alt text-[12px] font-extrabold">
          {competitionLabel}
        </span>
      </span>
      <Heading className="m-0 mt-3.5 font-hand text-[22px] sm:text-[27px] leading-[1.1] font-normal">{project.title}</Heading>
      <span className="mt-1.5 text-[13px] font-semibold text-indigo-700">
        {project.place} · {project.area}
      </span>
    </Link>
  );
}
