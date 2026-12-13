/**
 * Jednom, posle povezivanja baze: prebacuje projekte koji su bili u kodu u Payload.
 * Pokretanje: `npm run seed`. Projekti koji već postoje (isti slug) se ne menjaju, osim što
 * dobiju naslovne (desktop i mobilnu) koje nemaju. Skriptu je zato bezbedno pokrenuti ponovo.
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

type Variant = "landscape" | "portrait";

/**
 * Fotografija projekta: položena (landscape) je naslovna za računar, uspravna (portrait) za telefon.
 * Prvo traži lokalno (public/projekti/<ime>.jpg, odnosno <ime>-portrait.jpg), pa na starom sajtu
 * (<ime>-landscape.jpg / <ime>-portrait.jpg). Uspravne nema za svaki projekat, pa njen izostanak nije greška.
 */
async function findPhoto(image: string, variant: Variant): Promise<string | null> {
  const localName = variant === "landscape" ? image : `${image}-portrait`;
  for (const ext of ["webp", "jpg", "jpeg"]) {
    const file = path.join(ROOT, "public", "projekti", `${localName}.${ext}`);
    try {
      await fs.access(file);
      return file;
    } catch {}
  }
  const ext = OLD_EXT[image] ?? "jpg";
  const url = `${OLD}/assets/pictures-news/${image}-${variant}.${ext}`;
  try {
    const response = await fetch(url);
    const type = response.headers.get("content-type") ?? "";
    // Stari sajt na nepostojeću adresu može da vrati svoju početnu stranu (HTML) umesto 404.
    if (!response.ok || !type.startsWith("image/")) throw new Error(response.ok ? "nije slika" : String(response.status));
    const file = path.join(os.tmpdir(), `${image}-${variant}.${ext}`);
    await fs.writeFile(file, Buffer.from(await response.arrayBuffer()));
    return file;
  } catch (error) {
    if (variant === "landscape") console.warn(`  ✗ fotografija ${image}: ${error instanceof Error ? error.message : error}`);
    return null;
  }
}

type Payload = Awaited<ReturnType<typeof getPayload>>;

async function uploadPhoto(payload: Payload, project: SeedProject, variant: Variant): Promise<number | undefined> {
  if (!project.image) return undefined;
  const filePath = await findPhoto(project.image, variant);
  if (!filePath) return undefined;
  const media = await payload.create({
    collection: "media",
    data: { alt: project.title },
    filePath,
    context: { skipRevalidate: true },
  });
  return media.id;
}

const label = (photo?: number, photoMobile?: number) =>
  [photo && "desktop", photoMobile && "mobilni"].filter(Boolean).join(" + ") || "bez fotografije";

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
    // Već postoji: dopuni samo naslovne koje fale; tekst i izmene urednika ne diraj.
    const data: { photo?: number; photoMobile?: number } = {};
    if (!doc.photo) data.photo = await uploadPhoto(payload, project, "landscape");
    if (!doc.photoMobile) data.photoMobile = await uploadPhoto(payload, project, "portrait");
    if (data.photo || data.photoMobile) {
      await payload.update({ collection: "projects", id: doc.id, data, context: { skipRevalidate: true } });
      console.log(`🖼  dopunjeno ${project.slug} (${label(data.photo, data.photoMobile)})`);
    } else {
      console.log(`✓ postoji   ${project.slug}`);
    }
    return;
  }

  const photo = await uploadPhoto(payload, project, "landscape");
  const photoMobile = await uploadPhoto(payload, project, "portrait");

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
      photoMobile,
      link: project.link ?? {},
      position: project.position ?? {},
      _status: "published",
    },
  });
  console.log(`↑ dodat     ${project.slug} (${label(photo, photoMobile)})`);
}

const payload = await getPayload({ config });
// Redom, da redosled unosa (createdAt) prati redosled sa starog sajta.
for (const project of SEED_PROJECTS) {
  await seedProject(payload, project);
}
console.log("Gotovo. Da bi se promene videle na sajtu: u adminu otvori bilo koji projekat i klikni Objavljivanje (ili Redeploy na Vercelu).");
process.exit(0);
