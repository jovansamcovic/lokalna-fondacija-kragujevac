import "server-only";

import config from "@payload-config";
import { getPayload } from "payload";
import { cache } from "react";

import type { Media, Project as ProjectDoc } from "@/cms/payload-types";

import type { Project, ProjectPhoto, ProjectSummary } from "../model/types";

function toPhoto(media: ProjectDoc["photo"] | number | Media): ProjectPhoto | null {
  if (!media || typeof media !== "object") return null;
  const { url, alt, width, height } = media as Media;
  if (!url) return null;
  return { url, alt: alt ?? "", width: width ?? null, height: height ?? null };
}

function toProject(doc: ProjectDoc): Project {
  const hasPoint = typeof doc.position?.lat === "number" && typeof doc.position?.lng === "number";
  const hasLink = Boolean(doc.link?.href);
  return {
    slug: doc.slug ?? String(doc.id),
    title: doc.title,
    team: doc.team,
    competition: doc.competition,
    place: doc.place,
    area: doc.area,
    photo: toPhoto(doc.photo),
    photoMobile: toPhoto(doc.photoMobile),
    gallery: (doc.gallery ?? []).map(toPhoto).filter((photo): photo is ProjectPhoto => photo !== null),
    summary: doc.summary,
    body: doc.body as Project["body"],
    ...(hasLink && { link: { label: doc.link?.label || doc.link!.href!, href: doc.link!.href! } }),
    ...(hasPoint && { position: { lat: doc.position!.lat!, lng: doc.position!.lng! } }),
  };
}

/**
 * Svi objavljeni projekti, po konkursima (pa po redu unosa). Redni broj projekta na sajtu
 * (01, 02…) je mesto u ovoj listi. Rezultat se kešira po zahtevu; stranice se ponovo grade
 * kad urednik objavi izmenu (cms/hooks/revalidate.ts).
 */
export const getProjects = cache(async (): Promise<Project[]> => {
  const payload = await getPayload({ config });
  const { docs } = await payload.find({
    collection: "projects",
    where: { _status: { equals: "published" } },
    sort: ["competition", "id"],
    depth: 1,
    limit: 500,
    pagination: false,
  });
  return docs.map(toProject);
});

export async function getProject(slug: string): Promise<Project | undefined> {
  return (await getProjects()).find((project) => project.slug === slug);
}

/** Bez priče, za kartice i klijentske komponente. */
export function summarize(project: Project): ProjectSummary {
  const { body, gallery, ...rest } = project;
  void body;
  void gallery;
  return rest;
}
