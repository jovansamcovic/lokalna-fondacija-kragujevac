import type { NextConfig } from "next";
import { withPayload } from "@payloadcms/next/withPayload";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

/**
 * Stare adrese sa lfkg.rs (Angular sajt) trajno vode na nove, da se ne izgube
 * linkovi sa mreža i pozicije u pretrazi.
 */
const OLD_ROUTES: [string, string][] = [
  ["/about", "/o-nama/"],
  ["/mission", "/o-nama/"],
  ["/donors", "/podrzi/"],
  ["/competition", "/konkurs/"],
  ["/competition/3", "/konkurs/"],
  ["/competition/:id", "/konkurs/"],
  ["/news", "/projekti/"],
  ["/news/:id", "/projekti/"],
];

const nextConfig: NextConfig = {
  trailingSlash: true,
  // Fontovi za PDF prijave i znak za mejl: API rute prijave ih čitaju sa diska, pa moraju u serversku funkciju.
  outputFileTracingIncludes: {
    "/api/prijava": ["./assets/pdf-fonts/**", "./public/brand/lfkg-znak.png"],
    "/api/prijava/pdf": ["./assets/pdf-fonts/**", "./public/brand/lfkg-znak.png"],
  },
  images: {
    // Fotografije projekata: Vercel Blob u produkciji, Payload API (/api/media/file/…) lokalno.
    remotePatterns: [new URL("https://*.public.blob.vercel-storage.com/**")],
    localPatterns: [{ pathname: "/api/media/file/**" }, { pathname: "/**", search: "" }],
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
      // Fontovi se ne menjaju: pregledač ih ne preuzima ponovo.
      { source: "/fonts/:path*", headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }] },
    ];
  },
  async redirects() {
    return OLD_ROUTES.flatMap(([source, destination]) => [
      { source, destination, permanent: true },
      { source: `${source}/`, destination, permanent: true },
    ]);
  },
};

export default withPayload(withNextIntl(nextConfig), { devBundleServerPackages: false });
