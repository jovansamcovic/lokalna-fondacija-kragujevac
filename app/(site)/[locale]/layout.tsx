import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { NextIntlClientProvider, hasLocale } from "next-intl";
import { getMessages, getTranslations, setRequestLocale } from "next-intl/server";

import "../globals.css";
import { routing } from "@/src/i18n/routing";
import { Footer } from "@/src/4-features/footer";
import { Header } from "@/src/4-features/header";
import { ORG, SITE_URL } from "@/src/6-shared/config";
import { organizationJsonLd } from "@/src/6-shared/lib/seo";
import { JsonLd } from "@/src/6-shared/ui/json-ld";

type LocaleParams = { params: Promise<{ locale: string }> };

/** Stranice se osvežavaju bar na sat, da rok konkursa i datumi ne zastare i bez novog deploy-a. */
export const revalidate = 3600;

/** Samo tekst koji koriste klijentske komponente; ostalo se iscrta na serveru i ne šalje se dvaput. */
const CLIENT_NAMESPACES = ["Common", "Header", "Footer", "Story", "Projekti", "Podrzi", "Mapa", "Gallery", "Error"] as const;

export const viewport: Viewport = {
  themeColor: "#f8f5ec",
};

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: LocaleParams): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Metadata" });

  return {
    metadataBase: new URL(SITE_URL),
    applicationName: t("siteName"),
    title: { default: t("home.title"), template: `%s · ${t("siteName")}` },
    description: t("home.description"),
    keywords: t.raw("keywords") as string[],
    authors: [{ name: ORG.name }],
    creator: "Jovan Samčović",
    category: "nonprofit",
    icons: {
      icon: [{ url: "/favicon.png", type: "image/png" }, { url: "/icon-512.png", sizes: "512x512" }],
      apple: "/apple-touch-icon.png",
    },
    robots: { index: true, follow: true, "max-image-preview": "large" },
    verification: process.env.NEXT_PUBLIC_GOOGLE_VERIFICATION
      ? { google: process.env.NEXT_PUBLIC_GOOGLE_VERIFICATION }
      : undefined,
  };
}

type LocaleLayoutProps = Readonly<LocaleParams & { children: React.ReactNode }>;

export default async function LocaleLayout({ children, params }: LocaleLayoutProps) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();

  setRequestLocale(locale);
  const all = await getMessages();
  const messages = Object.fromEntries(CLIENT_NAMESPACES.map((key) => [key, all[key]]));

  return (
    <html lang={locale}>
      <body>
        <JsonLd data={organizationJsonLd(locale)} />
        <NextIntlClientProvider messages={messages}>
          <Header />
          <main id="sadrzaj">{children}</main>
          <Footer />
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
