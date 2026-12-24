import { Link } from "@/src/i18n/navigation";
import type { ProjectSummary } from "@/src/5-entities/project";
import { fallbackPhoto } from "@/src/6-shared/lib/fallback-photo";
import { ArtImage } from "@/src/6-shared/ui/art-image";

type Props = {
  project: ProjectSummary;
  /** Redni broj na sajtu („08“). */
  number: string;
  headingLevel?: "h2" | "h3";
};

/**
 * Kartica projekta u okviru (paspartu): fotografija uvučena u svetlu podlogu, tanka bela
 * linija oko nje. Na računaru položena 4:3, na telefonu uspravna 4:5. Ispod: broj i mesto, naziv.
 * Bez fotografije: ploča u boji fondacije sa velikim rednim brojem.
 * Hover: slika se lagano uveća i zatamni, narandžasta linija se razvuče po dnu, naziv se podvuče.
 */
export function ProjectCard({ project, number, headingLevel = "h3" }: Props) {
  const Heading = headingLevel;
  const hasPhoto = Boolean(project.photo || project.photoMobile);
  const fallback = fallbackPhoto(Number.parseInt(number, 10) - 1);

  return (
    <Link href={`/projekti/${project.slug}`} className="group block text-indigo no-underline">
      <span className="relative block aspect-[4/5] bg-[#fffdf8] p-3 lg:aspect-[4/3]">
        <span className="relative block h-full w-full overflow-hidden">
          <ArtImage
            desktop={hasPhoto ? project.photo : fallback.desktop}
            mobile={hasPhoto ? project.photoMobile : fallback.mobile}
            alt=""
            sizes={{ desktop: "(min-width: 1360px) 420px, 31vw", mobile: "(min-width: 640px) 48vw, 100vw" }}
            className="transition-transform duration-700 ease-out group-hover:scale-105"
          />
          {!hasPhoto && (
            <span
              className="absolute bottom-3 left-5 font-cond text-[clamp(88px,9vw,132px)] leading-none font-bold tracking-[-0.02em] text-[#fffdf8]"
              aria-hidden="true"
            >
              {number}
            </span>
          )}
          <span className="absolute inset-0 bg-indigo/[0.18] opacity-0 transition-opacity duration-500 group-hover:opacity-100" aria-hidden="true" />
          <span className="absolute bottom-0 left-0 h-0.5 w-0 bg-orange transition-[width] duration-500 ease-out group-hover:w-full" aria-hidden="true" />
        </span>
        <span
          className="pointer-events-none absolute inset-1.5 border border-white/80 shadow-[0_0_0_1px_rgba(36,22,110,0.08)]"
          aria-hidden="true"
        />
      </span>
      <span className="flex items-end justify-between gap-4 px-1 pt-3.5">
        <span className="flex flex-col gap-1.5">
          <span className="font-cond text-[11px] tracking-[0.12em] text-peri-ink uppercase">
            {number} · {project.place}
          </span>
          <Heading className="m-0 font-alt text-[18px] leading-snug font-semibold underline-offset-4 group-hover:underline lg:text-[17px]">
            {project.title}
          </Heading>
        </span>
        <span
          className="-translate-x-2 text-[20px] leading-none opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100"
          aria-hidden="true"
        >
          →
        </span>
      </span>
    </Link>
  );
}
