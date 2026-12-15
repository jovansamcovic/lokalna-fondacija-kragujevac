import type { MetadataRoute } from "next";

import { localizedPath, routing } from "@/src/i18n/routing";
import { getProjects } from "@/src/5-entities/project/api/projects";
import { SITE_URL } from "@/src/6-shared/config";

type Page = { path: string; priority: number; changeFrequency: "weekly" | "monthly" };

const PAGES: Page[] = [
  { path: "/", priority: 1, changeFrequency: "weekly" },
  { path: "/podrzi/", priority: 0.95, changeFrequency: "monthly" },
  { path: "/konkurs/", priority: 0.9, changeFrequency: "weekly" },
  { path: "/konkurs/prijava/", priority: 0.85, changeFrequency: "weekly" },
  { path: "/projekti/", priority: 0.8, changeFrequency: "monthly" },
  { path: "/mapa/", priority: 0.6, changeFrequency: "monthly" },
  { path: "/o-nama/", priority: 0.7, changeFrequency: "monthly" },
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const projects: Page[] = (await getProjects()).map((project) => ({
    path: `/projekti/${project.slug}/`,
    priority: 0.6,
    changeFrequency: "monthly",
  }));
  return routing.locales.flatMap((locale) =>
    [...PAGES, ...projects].map((page) => ({
      url: `${SITE_URL}${localizedPath(locale, page.path)}`,
      changeFrequency: page.changeFrequency,
      // Ćirilica je glavna verzija; latinica je malo niže, ali se indeksira (pretrage latinicom).
      priority: locale === routing.defaultLocale ? page.priority : Math.round(page.priority * 90) / 100,
      alternates: {
        languages: Object.fromEntries(
          routing.locales.map((code) => [code, `${SITE_URL}${localizedPath(code, page.path)}`]),
        ),
      },
    })),
  );
}
