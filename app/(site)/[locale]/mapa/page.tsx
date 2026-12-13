import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";

import { MapaPage } from "@/src/2-pages/mapa/mapa-page";
import { pageMetadata } from "@/src/6-shared/lib/seo";

type PageProps = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  return pageMetadata({ locale, path: "/mapa/", page: "mapa" });
}

export default async function Page({ params }: PageProps) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <MapaPage />;
}
