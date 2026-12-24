import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import { localizedPath, routing } from "@/src/i18n/routing";
import { isCompetitionOpen } from "@/src/5-entities/competition";
import { ORG, SITE_URL } from "@/src/6-shared/config";

export const SHARE_IMAGE = { url: "/og-image.png", width: 1200, height: 630 };

const OG_LOCALE: Record<string, string> = { "sr-Cyrl": "sr_RS", "sr-Latn": "sr_RS" };

type PageKey = "home" | "konkurs" | "prijava" | "projekti" | "mapa" | "oNama" | "podrzi";

type Options = {
  locale: string;
  path: string;
  /** Ključ u Metadata.* (naslov i opis), ili gotov naslov i opis (npr. za projekat). */
  page?: PageKey;
  title?: string;
  description?: string;
  image?: string;
  type?: "website" | "article";
};

/** Kanonski link + hreflang za obe verzije (ćirilica i latinica) i x-default. */
export function alternates(locale: string, path: string): Metadata["alternates"] {
  return {
    canonical: localizedPath(locale, path),
    languages: {
      ...Object.fromEntries(routing.locales.map((code) => [code, localizedPath(code, path)])),
      "x-default": localizedPath(routing.defaultLocale, path),
    },
  };
}

export async function pageMetadata({ locale, path, page, title, description, image, type = "website" }: Options): Promise<Metadata> {
  const t = await getTranslations({ locale, namespace: "Metadata" });
  const siteName = t("siteName");
  const finalTitle = title ?? t(`${page ?? "home"}.title`);
  // Posle roka opis u pretrazi više ne kaže da je konkurs otvoren.
  const closedKey = `${page ?? "home"}.descriptionClosed`;
  const pageDescription = !isCompetitionOpen() && t.has(closedKey) ? t(closedKey) : t(`${page ?? "home"}.description`);
  const finalDescription = description ?? pageDescription;
  const images = image
    ? [{ url: image, alt: finalTitle }]
    : [{ ...SHARE_IMAGE, alt: t("imageAlt") }];

  return {
    title: page === "home" ? { absolute: finalTitle } : finalTitle,
    description: finalDescription,
    alternates: alternates(locale, path),
    openGraph: {
      title: finalTitle,
      description: finalDescription,
      siteName,
      locale: OG_LOCALE[locale],
      url: localizedPath(locale, path),
      type,
      images,
    },
    twitter: {
      card: "summary_large_image",
      title: finalTitle,
      description: finalDescription,
      images: images.map((img) => img.url),
    },
  };
}

/** Organizacija (NGO) za Google: ime na oba pisma, grad, kontakt, mreže. */
export function organizationJsonLd(locale: string) {
  return {
    "@context": "https://schema.org",
    "@type": "NGO",
    "@id": `${SITE_URL}/#organizacija`,
    name: ORG.name,
    alternateName: [ORG.nameLatin, "LFKG", "ЛФКГ", "Lokalna fondacija KG"],
    url: `${SITE_URL}${localizedPath(locale, "/")}`,
    logo: `${SITE_URL}/icon-512.png`,
    image: `${SITE_URL}${SHARE_IMAGE.url}`,
    email: ORG.email,
    foundingDate: String(ORG.foundedYear),
    description:
      "Локална фондација Крагујевац прикупља донације грађана и компанија и враћа их у град кроз конкурсе за локалне иницијативе.",
    address: {
      "@type": "PostalAddress",
      addressLocality: "Kragujevac",
      postalCode: ORG.postalCode,
      addressCountry: "RS",
    },
    areaServed: { "@type": "City", name: "Kragujevac" },
    sameAs: [ORG.instagram, ORG.facebook, ORG.linkedin],
  };
}

export function breadcrumbJsonLd(locale: string, items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: `${SITE_URL}${localizedPath(locale, item.path)}`,
    })),
  };
}
