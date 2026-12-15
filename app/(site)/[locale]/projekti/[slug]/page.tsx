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
  // Jedan jasan smer napred (veliki blok), prethodni samo kao diskretan link ispod.
  const nextIndex = (index + 1) % all.length;
  const prevIndex = (index - 1 + all.length) % all.length;
  const next = all.length > 1 ? all[nextIndex] : null;
  const prev = all.length > 2 ? all[prevIndex] : null;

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
            className="pj-kenburns"
          />
        ) : (
          <ArtImage {...fallbackPhoto(index)} alt="" sizes={{ desktop: "100vw", mobile: "100vw" }} eager className="pj-kenburns" />
        )}
        <div className="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-black/35 to-transparent" aria-hidden="true" />
        <span className="pj-scroll absolute bottom-5 left-1/2 h-10 w-px -translate-x-1/2 bg-white/70" aria-hidden="true" />
        <div className="pj-fade absolute inset-x-0 top-0 flex items-center justify-between px-3 pt-3 text-white sm:px-8 sm:pt-5">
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
        <dl className="pj-rise m-0 grid min-w-0 flex-[1_1_220px] grid-cols-[auto_1fr] content-start gap-x-5 gap-y-3 text-[13px] leading-normal max-lg:order-2">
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
        <div className="pj-rise max-w-[680px] min-w-0 flex-[999_1_560px] [overflow-wrap:anywhere]">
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

      {next && (
        <nav aria-label={t("other")}>
          <Link
            href={`/projekti/${next.slug}`}
            className={`pj-next group relative block h-[64svh] min-h-[380px] overflow-hidden text-white no-underline lg:h-[78svh] ${COLORS[nextIndex % COLORS.length]}`}
          >
            <ArtImage
              desktop={next.photo ?? next.photoMobile ?? fallbackPhoto(nextIndex).desktop}
              mobile={next.photoMobile ?? next.photo ?? fallbackPhoto(nextIndex).desktop}
              alt=""
              sizes={{ desktop: "100vw", mobile: "100vw" }}
              className="pj-next-img"
            />
            <span className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent" aria-hidden="true" />
            <span className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-6 px-5 pb-7 sm:px-10 lg:pb-12">
              <span className="flex min-w-0 flex-col gap-2">
                <span className="font-cond text-[12px] tracking-[0.16em] uppercase tabular-nums opacity-90">
                  {t("nextProject")} · {number(nextIndex)} / {String(all.length).padStart(2, "0")}
                </span>
                <span className="pj-next-title font-alt text-[clamp(26px,4.2vw,52px)] leading-[1.05] font-extrabold [overflow-wrap:anywhere]">
                  {next.title}
                </span>
                {next.summary && (
                  <span className="hidden max-w-[52ch] text-[15px] font-medium opacity-85 sm:block">{next.summary}</span>
                )}
              </span>
              <span
                className="pj-next-arrow grid h-14 w-14 shrink-0 place-items-center rounded-[2px] bg-cream text-indigo lg:h-16 lg:w-16"
                aria-hidden="true"
              >
                <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.75">
                  <path d="M5 12h14M13 6l6 6-6 6" />
                </svg>
              </span>
            </span>
          </Link>

          <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 px-5 py-5 text-[14px] sm:px-10">
            {prev ? (
              <Link href={`/projekti/${prev.slug}`} className="group flex min-h-11 min-w-0 items-center gap-2 text-slate no-underline">
                <span className="transition-transform group-hover:-translate-x-1" aria-hidden="true">←</span>
                <span className="font-cond text-[12px] tracking-[0.14em] uppercase">{t("prevProject")}</span>
                <span className="truncate font-semibold text-indigo group-hover:underline">{prev.title}</span>
              </Link>
            ) : (
              <span />
            )}
            <Link href="/projekti" className="flex min-h-11 items-center font-semibold text-indigo">
              {t("back")}
            </Link>
          </div>
        </nav>
      )}
    </article>
  );
}
