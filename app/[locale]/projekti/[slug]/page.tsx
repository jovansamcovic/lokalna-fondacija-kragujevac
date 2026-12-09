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
import { Pin } from "@/src/6-shared/ui/decor";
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
      <article className="mx-auto max-w-[1320px] px-5 pt-10 pb-24 sm:px-10">
        <Link href="/projekti" className="font-semibold">
          ← {t("back")}
        </Link>
        <div className="mt-10 grid grid-cols-1 items-start gap-14 lg:grid-cols-[0.9fr_1.1fr]">
          <figure className="relative m-0 -rotate-2 bg-white p-4 pb-16 shadow-[0_20px_34px_-20px_rgba(36,22,110,0.55)]">
            <div className={`relative grid aspect-[4/3] place-items-center ${["bg-peri", "bg-orange", "bg-leaf", "bg-sun"][index % 4]}`}>
              {photo ? (
                <Image src={photo} alt={project.title} fill priority sizes="(min-width: 1024px) 560px, 92vw" className="object-cover" />
              ) : (
                <span className="cond text-[140px]" aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
              )}
            </div>
            <figcaption className="absolute bottom-4 left-6 font-hand text-[30px]">{project.title}</figcaption>
          </figure>

          <div>
            <p className="cond m-0 text-[22px] tracking-[0.06em] text-peri-ink">
              {common("competition", { number: project.competition })} · {String(index + 1).padStart(2, "0")}/{all.length}
            </p>
            <h1 className="mt-4 mb-6 font-alt text-[clamp(40px,5vw,72px)] leading-[1] font-extrabold tracking-[-0.02em]">
              {project.title}
            </h1>
            <p className="m-0 text-[22px] leading-[1.45] font-semibold">{project.summary}</p>

            <div className="relative mt-10 rotate-1 border-[1.5px] border-indigo bg-sun px-7 pt-10 pb-7">
              <Pin className="absolute -top-6 left-6 w-12" />
              <dl className="m-0 grid grid-cols-[auto_1fr] items-center gap-x-4 gap-y-3 text-[17px] font-semibold">
                <dt className="tag bg-leaf">{t("team")}</dt>
                <dd className="m-0 border-b-2 border-indigo py-1.5">{project.team}</dd>
                <dt className="tag bg-peri">{t("place")}</dt>
                <dd className="m-0 border-b-2 border-indigo py-1.5">{project.place}</dd>
                <dt className="tag bg-orange">{t("area")}</dt>
                <dd className="m-0 border-b-2 border-indigo py-1.5">{project.area}</dd>
                <dt className="tag bg-cream">{t("when")}</dt>
                <dd className="m-0 border-b-2 border-indigo py-1.5">{common("competition", { number: project.competition })}</dd>
              </dl>
            </div>

            <div className="mt-10 flex max-w-[640px] flex-col gap-5 text-[18px] leading-[1.7]">
              {project.body.map((paragraph) => (
                <p key={paragraph.slice(0, 24)} className="m-0">{paragraph}</p>
              ))}
              {project.link && (
                <p className="m-0">
                  <a href={project.link.href} target="_blank" rel="noopener" className="font-bold">
                    {project.link.label} ↗
                  </a>
                </p>
              )}
            </div>
          </div>
        </div>
      </article>

      {others.length > 0 && (
        <section className="bg-fog">
          <div className="mx-auto max-w-[1320px] px-5 py-20 sm:px-10">
            <div className="mb-12 flex flex-wrap items-end justify-between gap-6">
              <h2 className="cond m-0 text-[clamp(48px,6vw,88px)] text-peri-ink">{t("other")}</h2>
              <ButtonLink href="/konkurs" variant="orange">{t("nextCta")} →</ButtonLink>
            </div>
            <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4">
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
