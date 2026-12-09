import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Локална фондација Крагујевац",
    short_name: "ЛФКГ",
    description: "Донације за идеје суграђана у Крагујевцу.",
    start_url: "/",
    display: "standalone",
    background_color: "#f8f5ec",
    theme_color: "#f8f5ec",
    lang: "sr-Cyrl",
    icons: [
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
  };
}
