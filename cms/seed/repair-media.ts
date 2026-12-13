/**
 * Popravka fotografija čiji zapis postoji u bazi, a fajla nema u Vercel Blob-u (posledica greške
 * u prvom uvozu: deljeni `context` — vidi import.ts). Za svaku takvu fotografiju preuzima
 * original sa starog sajta (isto ime fajla) i ponovo ga šalje u isti zapis, pod istim imenom,
 * pa projekti ostaju povezani i adrese se ne menjaju. Ispravne fotografije se ne diraju.
 */
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";

import type { Payload } from "payload";

const OLD = process.env.OLD_SITE_URL ?? "https://lfkg.rs";

async function exists(url: string) {
  try {
    const response = await fetch(url, { method: "HEAD", signal: AbortSignal.timeout(15_000) });
    return response.ok;
  } catch {
    return false;
  }
}

async function fetchImage(name: string) {
  const response = await fetch(`${OLD}/assets/pictures-news/${encodeURIComponent(name)}`, {
    signal: AbortSignal.timeout(20_000),
  });
  const type = response.headers.get("content-type") ?? "";
  if (!response.ok || !type.startsWith("image/")) throw new Error(response.ok ? "nije slika" : String(response.status));
  return response;
}

async function download(filename: string) {
  // Payload duplikat imena preimenuje u „ime-1.jpg“, „ime-2.jpg“…; na starom sajtu je original „ime.jpg“.
  const original = filename.replace(/-\d+(\.[a-z0-9]+)$/i, "$1");
  const response = await fetchImage(filename).catch((error) => {
    if (original === filename) throw error;
    return fetchImage(original);
  });
  // Isto ime kao u bazi: Payload ime fajla uzima iz putanje.
  const file = path.join(await fs.mkdtemp(path.join(os.tmpdir(), "popravka-")), filename);
  await fs.writeFile(file, Buffer.from(await response.arrayBuffer()));
  return file;
}

export async function repairMedia(payload: Payload, log: (line: string) => void = console.log) {
  // Bez Blob-a (lokalno) fajlovi su na disku i ova popravka nema smisla.
  if (!process.env.BLOB_READ_WRITE_TOKEN) return;

  const { docs } = await payload.find({ collection: "media", limit: 1000, depth: 0, pagination: false });
  for (const doc of docs) {
    if (!doc.filename || !doc.url?.startsWith("http")) continue;
    if (await exists(doc.url)) continue;
    try {
      const filePath = await download(doc.filename);
      await payload.update({
        collection: "media",
        id: doc.id,
        data: {},
        filePath,
        overwriteExistingFiles: true,
        context: { skipRevalidate: true },
      });
      log(`🖼  vraćena  ${doc.filename}`);
    } catch (error) {
      log(`  ✗ ${doc.filename}: ${error instanceof Error ? error.message : error}`);
    }
  }
}
