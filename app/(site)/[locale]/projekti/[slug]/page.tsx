import type { Metadata } from "next";
import type { CSSProperties } from "react";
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
  // Tiha traka na kraju: prethodni i sledeći iste težine, sa malim sličicama.
  const nextIndex = (index + 1) % all.length;
  const prevIndex = (index - 1 + all.length) % all.length;
  const neighbours =
    all.length > 1
      ? [
          { project: all[prevIndex], i: prevIndex, label: t("prevProject"), dir: "prev" as const },
          ...(all.length > 2 ? [{ project: all[nextIndex], i: nextIndex, label: t("next"), dir: "next" as const }] : []),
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
        className={`relative overflow-hidden ${photo ? "h-[86svh] min-h-[460px] lg:h-[92svh]" : "h-[44svh] min-h-[300px] lg:h-[52svh]"} ${COLORS[index % COLORS.length]}`}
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
        {!photo && (
          <span
            className="pj-fade absolute bottom-4 left-5 font-cond text-[clamp(140px,24vw,320px)] leading-[0.9] font-bold tracking-[-0.03em] text-[#fffdf8] sm:left-10"
            aria-hidden="true"
          >
            {number(index)}
          </span>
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
          <div className="ui-text mt-7 text-[16px] leading-[1.75] text-indigo-700 lg:mt-9 lg:text-[17px]">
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
        <nav aria-label={t("other")} className="px-5 pb-10 sm:px-10 lg:pb-24">
          <div className="flex items-center justify-between gap-6 border-t border-indigo/15 pt-3 lg:pt-4">
            <span className="font-cond text-[12px] tracking-[0.14em] text-slate uppercase tabular-nums">
              {t("other")}
              <span className="lg:hidden">
                {" · "}
                {number(index)} / {String(all.length).padStart(2, "0")}
              </span>
            </span>
            {all.length <= 24 && (
              <span aria-hidden="true" className="pj-dots hidden items-center gap-2 lg:flex">
                {all.map((item, i) => (
                  <span key={item.slug} className={i === index ? "pj-dot-on" : "pj-dot"} style={{ "--d": `${i * 0.04}s` } as CSSProperties} />
                ))}
              </span>
            )}
            <Link href="/projekti" className="flex min-h-11 items-center text-[14px] font-semibold text-indigo">
              {t("back")}
            </Link>
          </div>
          {all.length <= 24 && (
            <span aria-hidden="true" className="pj-dots flex items-center gap-1.5 pt-1.5 pb-3.5 lg:hidden">
              {all.map((item, i) => (
                <span key={item.slug} className={i === index ? "pj-dot-on" : "pj-dot"} style={{ "--d": `${i * 0.04}s` } as CSSProperties} />
              ))}
            </span>
          )}
          <div className="grid lg:mt-7 lg:grid-cols-2 lg:gap-10">
            {neighbours.map(({ project: other, i, label, dir }) => (
              <Link
                key={dir}
                href={`/projekti/${other.slug}`}
                className={`pj-row group flex items-center gap-4 border-t border-indigo/10 py-3 text-indigo no-underline last:border-b lg:gap-5 lg:border-0 lg:py-0 lg:last:border-b-0 ${dir === "next" ? "lg:flex-row-reverse lg:text-right" : ""}`}
              >
                <span className={`relative block h-16 w-16 shrink-0 overflow-hidden lg:h-28 lg:w-28 ${COLORS[i % COLORS.length]}`}>
                  <ArtImage
                    desktop={other.photo ?? other.photoMobile ?? fallbackPhoto(i).desktop}
                    mobile={other.photoMobile ?? other.photo ?? fallbackPhoto(i).mobile}
                    alt=""
                    sizes={{ desktop: "112px", mobile: "64px" }}
                    className="transition-transform duration-500 group-hover:scale-[1.08]"
                  />
                </span>
                <span className={`flex min-w-0 flex-col gap-1 lg:gap-1.5 ${dir === "next" ? "lg:items-end" : ""}`}>
                  <span className="font-cond text-[12px] tracking-[0.14em] text-slate uppercase">
                    {dir === "prev" && <span className="pj-arrow pj-arrow-back inline-block">←</span>} {label}{" "}
                    {dir === "next" && <span className="pj-arrow inline-block">→</span>}
                  </span>
                  <span className="text-[16px] font-bold [overflow-wrap:anywhere] lg:text-[20px]">{other.title}</span>
                </span>
              </Link>
            ))}
          </div>
        </nav>
      )}
    </article>
  );
}
