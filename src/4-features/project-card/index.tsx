import { useTranslations } from "next-intl";

import { Link } from "@/src/i18n/navigation";
import type { ProjectSummary } from "@/src/5-entities/project";
import { ArtImage } from "@/src/6-shared/ui/art-image";

type Props = {
  project: ProjectSummary;
  /** Redni broj na sajtu („08“). */
  number: string;
  competitionLabel: string;
  /** Klase za kolonu u mreži (telefon i računar). */
  className?: string;
  /** Proporcija slike na računaru, npr. "lg:aspect-[3/2]". Na telefonu je uvek uspravna 3:4. */
  desktopAspect: string;
  /** `sizes` slike na računaru, prema širini kolone. */
  desktopSizes: string;
  headingLevel?: "h2" | "h3";
};

/**
 * Kartica projekta: velika fotografija (položena na računaru, uspravna na telefonu)
 * i ispod nje jedan diskretan red: broj, naziv, mesto i konkurs.
 */
export function ProjectCard({
  project,
  number,
  competitionLabel,
  className = "",
  desktopAspect,
  desktopSizes,
  headingLevel = "h2",
}: Props) {
  const t = useTranslations("Projekti");
  const Heading = headingLevel;
  const hasPhoto = Boolean(project.photo || project.photoMobile);

  return (
    <Link href={`/projekti/${project.slug}`} className={`group flex flex-col gap-2.5 text-indigo no-underline lg:gap-3.5 ${className}`}>
      <span className={`relative block aspect-[3/4] w-full overflow-hidden bg-fog ${desktopAspect}`}>
        {hasPhoto ? (
          <ArtImage
            desktop={project.photo}
            mobile={project.photoMobile}
            alt=""
            sizes={{ desktop: desktopSizes, mobile: "48vw" }}
            className="transition-opacity duration-500 group-hover:opacity-90"
          />
        ) : (
          <span className="absolute inset-x-0 bottom-0 p-4 font-hand text-[22px] leading-tight text-orange lg:p-8 lg:text-[30px]">
            {t("noPhoto")}
          </span>
        )}
      </span>
      <span className="flex flex-col gap-1 lg:flex-row lg:items-baseline lg:gap-3.5">
        <span className="font-cond text-[11px] tracking-[0.12em] text-peri-ink uppercase lg:text-[12px]">
          {number}
          <span className="lg:hidden"> · {project.place}</span>
        </span>
        <Heading className="m-0 font-alt text-[13px] leading-snug font-semibold group-hover:underline group-hover:underline-offset-4 lg:text-[15px]">
          {project.title}
        </Heading>
        <span className="hidden text-[13px] font-medium text-slate lg:ml-auto lg:block">
          {project.place} · {competitionLabel}
        </span>
      </span>
    </Link>
  );
}
