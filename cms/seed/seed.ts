/**
 * Jednom, posle povezivanja baze: prebacuje projekte koji su bili u kodu u Payload.
 * Pokretanje: `npm run seed`. Projekti koji već postoje (isti slug) se ne menjaju, osim što
 * dobiju fotografiju ako je nemaju. Skriptu je zato bezbedno pokrenuti ponovo.
 *
 * Fotografije: uzima ih iz public/projekti/ ako postoje (posle `npm run assets` sa starim
 * kodom), a inače pokušava da ih preuzme sa starog sajta (OLD_SITE_URL, podrazumevano lfkg.rs).
 */
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";

import config from "@payload-config";
import { getPayload } from "payload";

import { SEED_PROJECTS, type SeedProject } from "./projects";

const ROOT = process.cwd();
const OLD = process.env.OLD_SITE_URL ?? "https://lfkg.rs";
/** Na starom sajtu dve fotografije su bile .jpeg. */
const OLD_EXT: Record<string, string> = { mural: "jpeg", srce: "jpeg" };

function paragraph(text: string) {
  return {
    type: "paragraph",
    format: "",
    indent: 0,
    version: 1,
    direction: "ltr" as const,
    textFormat: 0,
    textStyle: "",
    children: [{ type: "text", text, format: 0, mode: "normal", style: "", detail: 0, version: 1 }],
  };
}

function lexical(paragraphs: string[]) {
  return {
    root: { type: "root", format: "" as const, indent: 0, version: 1, direction: "ltr" as const, children: paragraphs.map(paragraph) },
  };
}

async function findPhoto(image: string): Promise<string | null> {
  for (const ext of ["webp", "jpg", "jpeg"]) {
    const file = path.join(ROOT, "public", "projekti", `${image}.${ext}`);
    try {
      await fs.access(file);
      return file;
    } catch {}
  }
  const ext = OLD_EXT[image] ?? "jpg";
  const url = `${OLD}/assets/pictures-news/${image}-landscape.${ext}`;
  try {
    const response = await fetch(url);
    if (!response.ok) throw new Error(String(response.status));
    const file = path.join(os.tmpdir(), `${image}.${ext}`);
    await fs.writeFile(file, Buffer.from(await response.arrayBuffer()));
    return file;
  } catch (error) {
    console.warn(`  ✗ fotografija ${image}: ${error instanceof Error ? error.message : error}`);
    return null;
  }
}

type Payload = Awaited<ReturnType<typeof getPayload>>;

async function uploadPhoto(payload: Payload, project: SeedProject): Promise<number | undefined> {
  if (!project.image) return undefined;
  const filePath = await findPhoto(project.image);
  if (!filePath) return undefined;
  const media = await payload.create({
    collection: "media",
    data: { alt: project.title },
    filePath,
    context: { skipRevalidate: true },
  });
  return media.id;
}

async function seedProject(payload: Payload, project: SeedProject) {
  const existing = await payload.find({
    collection: "projects",
    where: { slug: { equals: project.slug } },
    limit: 1,
    depth: 0,
    draft: true,
  });
  const doc = existing.docs[0];
  if (doc) {
    if (doc.photo || !project.image) {
      console.log(`✓ postoji   ${project.slug}`);
      return;
    }
    // Ranije uneto bez fotografije: dodaj je, ostalo (i izmene urednika) ne diraj.
    const photo = await uploadPhoto(payload, project);
    if (photo) {
      await payload.update({ collection: "projects", id: doc.id, data: { photo }, context: { skipRevalidate: true } });
      console.log(`🖼  slika     ${project.slug}`);
    } else {
      console.log(`✓ postoji   ${project.slug} (bez fotografije)`);
    }
    return;
  }

  const photo = await uploadPhoto(payload, project);

  await payload.create({
    collection: "projects",
    context: { skipRevalidate: true },
    data: {
      title: project.title,
      slug: project.slug,
      team: project.team,
      competition: project.competition,
      place: project.place,
      area: project.area,
      summary: project.summary,
      body: lexical(project.body),
      photo,
      link: project.link ?? {},
      position: project.position ?? {},
      _status: "published",
    },
  });
  console.log(`↑ dodat     ${project.slug}${photo ? " (sa fotografijom)" : ""}`);
}

const payload = await getPayload({ config });
// Redom, da redosled unosa (createdAt) prati redosled sa starog sajta.
for (const project of SEED_PROJECTS) {
  await seedProject(payload, project);
}
console.log("Gotovo.");
process.exit(0);
