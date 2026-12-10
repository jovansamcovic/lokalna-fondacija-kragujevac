import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";

import { Link } from "@/src/i18n/navigation";
import { localizedPath, routing } from "@/src/i18n/routing";
import { ProjectCard } from "@/src/4-features/project-card";
import { getProject, PROJECTS } from "@/src/5-entities/project";
import { projectPhoto } from "@/src/5-entities/project/lib/photo";
import { ORG, SITE_URL } from "@/src/6-shared/config";
import { breadcrumbJsonLd, pageMetadata } from "@/src/6-shared/lib/seo";
import { inScript } from "@/src/6-shared/lib/translit";
import { ButtonLink } from "@/src/6-shared/ui/button";
import { JsonLd } from "@/src/6-shared/ui/json-ld";

type PageProps = { params: Promise<{ locale: string; slug: string }> };

export function generateStaticParams() {
  return routing.locales.flatMap((locale) => PROJECTS.map((project) => ({ locale, slug: project.slug })));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale, slug } = await params;
  const found = getProject(slug);
  if (!found) return {};
  const project = inScript(locale, found);
  const city = inScript(locale, "Крагујевац");
  return pageMetadata({
    locale,
    path: `/projekti/${slug}/`,
    title: `${project.title} — ${project.place === city ? city : `${project.place}, ${city}`}`,
    description: `${project.summary} ${project.body[0]}`.slice(0, 160),
    image: projectPhoto(project.image) ?? undefined,
    type: "article",
  });
}

export default async function Page({ params }: PageProps) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const found = getProject(slug);
  if (!found) notFound();

  const t = await getTranslations("Projekti");
  const common = await getTranslations("Common");
  const all = inScript(locale, PROJECTS);
  const index = all.findIndex((item) => item.slug === slug);
  const project = all[index];
  const photo = projectPhoto(project.image);
  const others = all.filter((item) => item.slug !== slug && item.competition === project.competition).slice(0, 4);

  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: project.title,
    description: project.summary,
    articleBody: project.body.join("\n\n"),
    inLanguage: locale,
    image: photo ? `${SITE_URL}${photo}` : `${SITE_URL}/og-image.png`,
    mainEntityOfPage: `${SITE_URL}${localizedPath(locale, `/projekti/${slug}/`)}`,
    author: { "@type": "Organization", name: ORG.name },
    publisher: { "@id": `${SITE_URL}/#organizacija` },
    about: { "@type": "Place", name: `${project.place}, Kragujevac` },
  };

  return (
    <>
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
      <article className="ui-sec !pt-10">
        <div className="ui-wrap">
          <Link href="/projekti" className="text-[15px] font-bold no-underline hover:underline">
            ← {t("back")}
          </Link>
          <div className="mt-8 grid grid-cols-1 items-start gap-12 lg:grid-cols-[1fr_1fr] lg:gap-16">
            <div className="lg:sticky lg:top-24">
              <div
                className={`relative grid aspect-[4/3] place-items-center overflow-hidden rounded-[28px] ${["bg-peri", "bg-orange", "bg-leaf", "bg-sun"][index % 4]}`}
              >
                {photo ? (
                  <Image src={photo} alt={project.title} fill priority sizes="(min-width: 1024px) 540px, 92vw" className="object-cover" />
                ) : (
                  <span className="ui-num text-[clamp(96px,14vw,150px)]" aria-hidden="true">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                )}
              </div>
            </div>

            <div>
              <p className="ui-kicker">
                {common("competition", { number: project.competition })} · {String(index + 1).padStart(2, "0")}/{all.length}
              </p>
              <h1 className="ui-h1">{project.title}</h1>
              <p className="mt-6 mb-0 text-[clamp(19px,1.8vw,22px)] leading-[1.5] font-semibold">{project.summary}</p>

              <dl className="ui-card m-0 mt-8 grid grid-cols-2 gap-x-6 gap-y-5">
                {[
                  { label: t("team"), value: project.team },
                  { label: t("place"), value: project.place },
                  { label: t("area"), value: project.area },
                  { label: t("when"), value: common("competition", { number: project.competition }) },
                ].map((row) => (
                  <div key={row.label}>
                    <dt className="ui-kicker !mb-1 !text-[13px]">{row.label}</dt>
                    <dd className="m-0 text-[16px] leading-snug font-bold">{row.value}</dd>
                  </div>
                ))}
              </dl>

              <div className="ui-text mt-10 max-w-[640px] text-indigo-700">
                {project.body.map((paragraph) => (
                  <p key={paragraph.slice(0, 24)}>{paragraph}</p>
                ))}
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
        </div>
      </article>

      {others.length > 0 && (
        <section className="ui-sec ui-fog">
          <div className="ui-wrap">
            <div className="mb-10 flex flex-wrap items-end justify-between gap-6">
              <h2 className="ui-h2">{t("other")}</h2>
              <ButtonLink href="/konkurs" variant="outline">
                {t("nextCta")} →
              </ButtonLink>
            </div>
            <div className="grid grid-cols-2 gap-x-4 gap-y-8 lg:grid-cols-4">
              {others.map((other) => {
                const otherIndex = all.findIndex((item) => item.slug === other.slug);
                return (
                  <ProjectCard
                    key={other.slug}
                    project={other}
                    index={otherIndex}
                    photo={projectPhoto(other.image)}
                    competitionLabel={common("competition", { number: other.competition })}
                  />
                );
              })}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
