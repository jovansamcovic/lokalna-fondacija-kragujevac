import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";

import { ONamaPage } from "@/src/2-pages/o-nama/o-nama-page";
import { pageMetadata } from "@/src/6-shared/lib/seo";

type PageProps = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  return pageMetadata({ locale, path: "/o-nama/", page: "oNama" });
}

export default async function Page({ params }: PageProps) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <ONamaPage />;
}
