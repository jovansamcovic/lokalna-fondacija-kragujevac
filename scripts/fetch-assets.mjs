/**
 * Jednom, pre objavljivanja: preuzima fotografije projekata i konkursnu dokumentaciju
 * sa starog sajta (lfkg.rs) u public/. Pokretanje: `npm run assets`.
 * Fajlovi koji već postoje se preskaču.
 */
import fs from "node:fs/promises";
import path from "node:path";

const OLD = process.env.OLD_SITE_URL ?? "https://lfkg.rs";
const ROOT = path.resolve(import.meta.dirname, "..");

const PHOTOS = [
  "pomerime", "reciklica", "desavanja", "piskolovka", "nuka", "snajke", "mural",
  "srce", "male-ruke", "karaman", "staza", "objektivno", "sto-tenis",
];
const PHOTO_EXT = { mural: "jpeg", srce: "jpeg" };

const DOCUMENTS = [
  "Отворен позив за иницијативе.docx",
  "Пријавни формулар.docx",
  "Како попунити формулар.docx",
  "Често постављана питања.docx",
];

async function download(url, target) {
  try {
    await fs.access(target);
    console.log("✓ postoji", path.relative(ROOT, target));
    return;
  } catch {}
  const response = await fetch(url);
  if (!response.ok) {
    console.warn("✗", response.status, url);
    return;
  }
  await fs.mkdir(path.dirname(target), { recursive: true });
  await fs.writeFile(target, Buffer.from(await response.arrayBuffer()));
  console.log("↓", path.relative(ROOT, target));
}

for (const name of PHOTOS) {
  const ext = PHOTO_EXT[name] ?? "jpg";
  await download(`${OLD}/assets/pictures-news/${name}-landscape.${ext}`, path.join(ROOT, "public/projekti", `${name}.jpg`));
}

for (const file of DOCUMENTS) {
  await download(
    `${OLD}/assets/documents/competition_3/${encodeURIComponent(file)}`,
    path.join(ROOT, "public/dokumenta/konkurs-3", file),
  );
}

console.log("Gotovo. Pokreni `npm run build` da bi se fotografije pojavile na karticama.");
