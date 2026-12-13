/**
 * Uvoz projekata sa starog sajta (lfkg.rs) u Payload. Koriste ga `npm run seed` (lokalno) i
 * jednokratna migracija `uvoz_stari_sajt` (na Vercelu, pri deployu).
 *
 * - Tekst priče: pun tekst vesti sa starog sajta (stari-sajt.ts); ako vest ne postoji, kratak opis iz koda.
 * - Fotografije: <ime>-landscape (naslovna za desktop) i <ime>-portrait (naslovna za mobilni).
 * - Projekat koji već postoji (isti slug ili isti naslov kao vest na starom sajtu) se ne menja,
 *   samo dobija naslovne koje nema. Zato je uvoz bezbedno pokrenuti više puta.
 * - Slika koja ne može da se preuzme samo se preskače; uvoz teksta se nastavlja.
 */
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";

import type { Payload } from "payload";

import { SEED_PROJECTS, type SeedProject } from "./projects";
import { OLD_NEWS } from "./stari-sajt";

type Variant = "landscape" | "portrait";

const OLD = process.env.OLD_SITE_URL ?? "https://lfkg.rs";
const news = OLD_NEWS;
/**
 * Uvek nov objekat: Payload koristi prosleđeni `context` direktno (po referenci), a plugin za
 * Vercel Blob u njega pamti fajl prvog uploada. Sa zajedničkim objektom svaki sledeći upload
 * bi bio upisan u bazu, ali fajl ne bi stigao u Blob.
 */
const ctx = () => ({ skipRevalidate: true });

function lexical(paragraphs: string[]) {
  return {
    root: {
      type: "root",
      format: "" as const,
      indent: 0,
      version: 1,
      direction: "ltr" as const,
      children: paragraphs.map((text) => ({
        type: "paragraph",
        format: "",
        indent: 0,
        version: 1,
        direction: "ltr" as const,
        textFormat: 0,
        textStyle: "",
        children: [{ type: "text", text, format: 0, mode: "normal", style: "", detail: 0, version: 1 }],
      })),
    },
  };
}

const normalize = (text: string) => text.replace(/[„“”"!?.:]/g, "").replace(/\s+/g, " ").trim().toLowerCase();

/** Prvo lokalno (public/projekti/<ime>.jpg, <ime>-portrait.jpg), pa sa starog sajta. */
async function findPhoto(image: string, variant: Variant, log: (line: string) => void): Promise<string | null> {
  const localName = variant === "landscape" ? image : `${image}-portrait`;
  for (const ext of ["webp", "jpg", "jpeg"]) {
    const file = path.join(process.cwd(), "public", "projekti", `${localName}.${ext}`);
    try {
      await fs.access(file);
      return file;
    } catch {}
  }
  const ext = news[image]?.ext ?? (["mural", "srce"].includes(image) ? "jpeg" : "jpg");
  const url = `${OLD}/assets/pictures-news/${image}-${variant}.${ext}`;
  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(20_000) });
    const type = response.headers.get("content-type") ?? "";
    // Stari sajt na nepostojeću adresu može da vrati svoju početnu stranu (HTML) umesto 404.
    if (!response.ok || !type.startsWith("image/")) throw new Error(response.ok ? "nije slika" : String(response.status));
    const file = path.join(os.tmpdir(), `${image}-${variant}.${ext}`);
    await fs.writeFile(file, Buffer.from(await response.arrayBuffer()));
    return file;
  } catch (error) {
    log(`  ✗ ${image}-${variant}: ${error instanceof Error ? error.message : error}`);
    return null;
  }
}

async function uploadPhoto(payload: Payload, project: SeedProject, variant: Variant, log: (line: string) => void) {
  if (!project.image) return undefined;
  const filePath = await findPhoto(project.image, variant, log);
  if (!filePath) return undefined;
  const media = await payload.create({ collection: "media", data: { alt: project.title }, filePath, context: ctx() });
  return media.id;
}

const label = (photo?: number, photoMobile?: number) =>
  [photo && "desktop", photoMobile && "mobilni"].filter(Boolean).join(" + ") || "bez fotografije";

async function importProject(payload: Payload, project: SeedProject, log: (line: string) => void) {
  const old = project.image ? news[project.image] : undefined;
  const titles = [project.title, old?.title].filter(Boolean).map((t) => normalize(t!));

  const { docs } = await payload.find({ collection: "projects", limit: 500, depth: 0, draft: true, pagination: false });
  const doc = docs.find((d) => d.slug === project.slug || titles.includes(normalize(d.title)));

  if (doc) {
    const data: { photo?: number; photoMobile?: number } = {};
    if (!doc.photo) data.photo = await uploadPhoto(payload, project, "landscape", log);
    if (!doc.photoMobile) data.photoMobile = await uploadPhoto(payload, project, "portrait", log);
    if (data.photo || data.photoMobile) {
      await payload.update({ collection: "projects", id: doc.id, data, context: ctx() });
      log(`🖼  dopunjeno ${doc.slug} (${label(data.photo, data.photoMobile)})`);
    } else {
      log(`✓ postoji   ${doc.slug}`);
    }
    return;
  }

  const photo = await uploadPhoto(payload, project, "landscape", log);
  const photoMobile = await uploadPhoto(payload, project, "portrait", log);
  await payload.create({
    collection: "projects",
    context: ctx(),
    data: {
      title: project.title,
      slug: project.slug,
      team: project.team,
      competition: project.competition,
      place: project.place,
      area: project.area,
      summary: project.summary,
      body: lexical(old?.text.length ? old.text : project.body),
      photo,
      photoMobile,
      link: project.link ?? {},
      position: project.position ?? {},
      ...(project.position && { coordinates: `${project.position.lat}, ${project.position.lng}` }),
      _status: "published",
    },
  });
  log(`↑ dodat     ${project.slug} (${label(photo, photoMobile)})`);
}

/** Redom, da redosled unosa (id) prati redosled sa starog sajta. */
export async function importProjects(payload: Payload, log: (line: string) => void = console.log) {
  for (const project of SEED_PROJECTS) {
    await importProject(payload, project, log);
  }
}
