import "server-only";

import fs from "node:fs";
import path from "node:path";

/** Putanja do fotografije projekta ako fajl postoji u public/projekti/, inače null. */
export function projectPhoto(image: string | null): string | null {
  if (!image) return null;
  for (const ext of ["webp", "jpg", "jpeg"]) {
    const file = path.join(process.cwd(), "public", "projekti", `${image}.${ext}`);
    if (fs.existsSync(file)) return `/projekti/${image}.${ext}`;
  }
  return null;
}
