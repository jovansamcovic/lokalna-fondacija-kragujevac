import type { Metadata } from "next";
import { RichText } from "@payloadcms/richtext-lexical/react";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";

import { Link } from "@/src/i18n/navigation";
import { localizedPath, routing } from "@/src/i18n/routing";
import { ProjectGallery } from "@/src/3-widgets/project-gallery";
import { projectParagraphs } from "@/src/5-entities/project";
import { getProject, getProjects } from "@/src/5-entities/project/api/projects";
import { ORG, SITE_URL } from "@/src/6-shared/config";
import { fallbackPhoto } from "@/src/6-shared/lib/fallback-photo";
import { breadcrumbJsonLd, pageMetadata } from "@/src/6-shared/lib/seo";
import { inScript } from "@/src/6-shared/lib/translit";
import { ArtImage } from "@/src/6-shared/ui/art-image";
import { JsonLd } from "@/src/6-shared/ui/json-ld";

type PageProps = { params: Promise<{ locale: string; slug: string }> };

export async function generateStaticParams() {
  const projects = await getProjects();
  return routing.locales.flatMap((locale) => projects.map((project) => ({ locale, slug: project.slug })));
}

// Projekat dodat posle builda se izgradi pri prvoj poseti (nepostojeći slug vraća 404).
export const dynamicParams = true;

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale, slug } = await params;
  const found = await getProject(slug);
  if (!found) return {};
  const project = inScript(locale, found);
  const city = inScript(locale, "Крагујевац");
  return pageMetadata({
    locale,
    path: `/projekti/${slug}/`,
    title: `${project.title} — ${project.place === city ? city : `${project.place}, ${city}`}`,
    description: `${project.summary} ${projectParagraphs(project.body)[0] ?? ""}`.trim().slice(0, 160),
    image: project.photo?.url ?? undefined,
    type: "article",
  });
}

const COLORS = ["bg-peri", "bg-orange", "bg-leaf", "bg-sun"];

/**
 * Stranica projekta, bez headera: naslovna fotografija od ivice do ivice (položena na računaru,
 * uspravna na telefonu), pa priča, galerija kao u časopisu i prethodni / sledeći projekat.
 */
export default async function Page({ params }: PageProps) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const found = await getProject(slug);
  if (!found) notFound();

  const t = await getTranslations("Projekti");
  const common = await getTranslations("Common");
  const all = inScript(locale, await getProjects());
  const index = all.findIndex((item) => item.slug === slug);
  const project = all[index];
  const number = (i: number) => String(i + 1).padStart(2, "0");
  const photo = project.photo?.url ?? project.photoMobile?.url ?? null;
  const absolutePhoto = photo && (photo.startsWith("http") ? photo : `${SITE_URL}${photo}`);
  const neighbours =
    all.length > 1
      ? [
          { project: all[(index - 1 + all.length) % all.length], label: t("prev"), align: "left" as const },
          { project: all[(index + 1) % all.length], label: t("next"), align: "right" as const },
        ]
      : [];

  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: project.title,
    description: project.summary,
    articleBody: projectParagraphs(project.body).join("\n\n"),
    inLanguage: locale,
    image: absolutePhoto ?? `${SITE_URL}/og-image.png`,
    mainEntityOfPage: `${SITE_URL}${localizedPath(locale, `/projekti/${slug}/`)}`,
    author: { "@type": "Organization", name: ORG.name },
    publisher: { "@id": `${SITE_URL}/#organizacija` },
    about: { "@type": "Place", name: `${project.place}, Kragujevac` },
  };

  const meta = [
    { label: t("team"), value: project.team },
    { label: t("place"), value: project.place, map: Boolean(project.position) },
    { label: t("area"), value: project.area },
    { label: t("when"), value: common("competition", { number: project.competition }) },
  ];

  return (
    <article>
      <JsonLd
        data={[
          articleJsonLd,
          breadcrumbJsonLd(locale, [
            { name: inScript(locale, "Почетна"), path: "/" },
            { name: t("back"), path: "/projekti/" },
            { name: project.title, path: `/projekti/${slug}/` },
          ]),
        ]}
      />

      <header
        className={`relative overflow-hidden ${photo ? "h-[86svh] min-h-[460px] lg:h-[92svh]" : "h-[56svh] min-h-[340px] lg:h-[66svh]"} ${COLORS[index % COLORS.length]}`}
      >
        {photo ? (
          <ArtImage
            desktop={project.photo}
            mobile={project.photoMobile}
            alt={project.photo?.alt || project.title}
            sizes={{ desktop: "100vw", mobile: "100vw" }}
            eager
          />
        ) : (
          <ArtImage {...fallbackPhoto(index)} alt="" sizes={{ desktop: "100vw", mobile: "100vw" }} eager />
        )}
        <div className="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-black/35 to-transparent" aria-hidden="true" />
        <div className="absolute inset-x-0 top-0 flex items-center justify-between px-3 pt-3 text-white sm:px-8 sm:pt-5">
          <Link href="/projekti" className="flex min-h-11 items-center gap-2.5 px-2 text-[14px] font-semibold text-white no-underline hover:underline">
            <svg aria-hidden="true" viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="1.75">
              <path d="M19 12H5M11 6l-6 6 6 6" />
            </svg>
            {t("backShort")}
          </Link>
          <span className="px-2 font-cond text-[13px] tracking-[0.1em] tabular-nums">
            {number(index)} / {String(all.length).padStart(2, "0")}
          </span>
        </div>
      </header>

      <div className="mx-auto flex max-w-[1200px] flex-wrap gap-x-20 gap-y-10 px-5 pt-[clamp(36px,6vw,72px)] pb-[clamp(48px,8vw,112px)] sm:px-10">
        <dl className="m-0 grid min-w-0 flex-[1_1_220px] grid-cols-[auto_1fr] content-start gap-x-5 gap-y-3 text-[13px] leading-normal max-lg:order-2">
          {meta.map((row) => (
            <div key={row.label} className="contents">
              <dt className="font-cond tracking-[0.12em] text-peri-ink uppercase">{row.label}</dt>
              <dd className="m-0 font-medium [overflow-wrap:anywhere]">
                {row.value}
                {row.map && (
                  <>
                    {" · "}
                    <Link href="/mapa" className="font-semibold">
                      {t("onMap")}
                    </Link>
                  </>
                )}
              </dd>
            </div>
          ))}
        </dl>
        <div className="max-w-[680px] min-w-0 flex-[999_1_560px] [overflow-wrap:anywhere]">
          <h1 className="m-0 font-alt text-[22px] leading-tight font-extrabold lg:text-[26px]">{project.title}</h1>
          <p className="mt-2 mb-0 text-[16px] font-semibold text-slate lg:text-[17px]">{project.summary}</p>
          <div className="ui-text mt-7 text-[16px] leading-[1.75] text-indigo-700 lg:mt-9 lg:text-[18px]">
            <RichText data={project.body} disableContainer />
            {project.link && (
              <p>
                <a href={project.link.href} target="_blank" rel="noopener" className="font-bold text-indigo">
                  {project.link.label} ↗
                </a>
              </p>
            )}
          </div>
        </div>
      </div>

      <ProjectGallery photos={project.gallery} title={project.title} />

      {neighbours.length > 0 && (
        <nav aria-label={t("other")} className="flex flex-wrap gap-0.5">
          {neighbours.map(({ project: other, label, align }) => {
            const otherIndex = all.findIndex((item) => item.slug === other.slug);
            return (
              <Link
                key={align}
                href={`/projekti/${other.slug}`}
                className={`group relative block h-[240px] flex-[1_1_360px] overflow-hidden no-underline lg:h-[380px] ${COLORS[otherIndex % COLORS.length]}`}
              >
                <ArtImage
                  desktop={other.photo ?? other.photoMobile ?? fallbackPhoto(otherIndex).desktop}
                  mobile={other.photo ?? other.photoMobile ?? fallbackPhoto(otherIndex).desktop}
                  alt=""
                  sizes={{ desktop: "50vw", mobile: "100vw" }}
                  className="transition-transform duration-700 group-hover:scale-[1.03]"
                />
                <span
                  className={`absolute bottom-6 flex flex-col gap-1.5 bg-cream px-4 py-3 lg:bottom-9 ${align === "left" ? "left-5 lg:left-10" : "right-5 items-end text-right lg:right-10"}`}
                >
                  <span className="font-cond text-[11px] tracking-[0.14em] text-peri-ink uppercase">
                    {align === "left" ? `← ${label}` : `${label} →`}
                  </span>
                  <span className="font-alt text-[15px] font-extrabold text-indigo lg:text-[16px]">{other.title}</span>
                </span>
              </Link>
            );
          })}
        </nav>
      )}
    </article>
  );
}
