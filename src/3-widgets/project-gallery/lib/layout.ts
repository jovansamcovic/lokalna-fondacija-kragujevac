import type { ProjectPhoto } from "@/src/5-entities/project";

/** Jedna fotografija u rasporedu: klase za telefon (6 kolona) i računar (12 kolona). */
export type Placed = { photo: ProjectPhoto; index: number; cls: string; aspect: string; sizes: string };
export type Row = { cls: string; items: Placed[] };

type Kind = "L" | "P";
const kindOf = (photo: ProjectPhoto): Kind =>
  photo.width && photo.height && photo.height > photo.width ? "P" : "L";

/**
 * Šabloni redova, kao u modnom časopisu: položena pored uspravne, dve pomerene, jedna preko
 * cele širine, pa tri uspravne različitih visina. Pune klase (ne sklapaju se), da ih Tailwind nađe.
 */
const TEMPLATES: { kinds: Kind[]; row: string; items: { cls: string; aspect: string; sizes: string }[] }[] = [
  {
    kinds: ["L", "P"],
    row: "items-end",
    items: [
      { cls: "col-span-6 lg:col-span-8", aspect: "aspect-[3/2]", sizes: "(min-width: 1024px) 64vw, 96vw" },
      { cls: "col-span-4 lg:col-span-4", aspect: "aspect-[3/4]", sizes: "(min-width: 1024px) 32vw, 64vw" },
    ],
  },
  {
    kinds: ["P", "L"],
    row: "items-start lg:pt-16",
    items: [
      { cls: "col-span-3 lg:col-start-2 lg:col-span-4", aspect: "aspect-[4/5]", sizes: "(min-width: 1024px) 32vw, 48vw" },
      { cls: "col-span-3 mt-16 lg:col-start-7 lg:col-span-6 lg:mt-40", aspect: "aspect-[3/2]", sizes: "(min-width: 1024px) 48vw, 48vw" },
    ],
  },
  {
    kinds: ["L"],
    row: "lg:pt-12",
    items: [{ cls: "col-span-6 lg:col-span-12", aspect: "aspect-[3/2] lg:aspect-[21/9]", sizes: "100vw" }],
  },
  {
    kinds: ["P", "P", "P"],
    row: "items-end",
    items: [
      { cls: "col-span-3 lg:col-span-5", aspect: "aspect-[4/5]", sizes: "(min-width: 1024px) 40vw, 48vw" },
      { cls: "col-span-3 mb-10 lg:col-start-7 lg:col-span-3 lg:mb-0", aspect: "aspect-[3/4]", sizes: "(min-width: 1024px) 24vw, 48vw" },
      { cls: "col-span-4 col-start-2 lg:col-start-auto lg:col-span-3 lg:mb-28", aspect: "aspect-[3/4]", sizes: "(min-width: 1024px) 24vw, 64vw" },
    ],
  },
];

/** Kad šablon ne može da se popuni, ostatak ide ovako. */
const FALLBACK: Record<string, { kinds: Kind[]; row: string; items: { cls: string; aspect: string; sizes: string }[] }> = {
  LL: {
    kinds: ["L", "L"],
    row: "items-end",
    items: [
      { cls: "col-span-6 lg:col-span-7", aspect: "aspect-[3/2]", sizes: "(min-width: 1024px) 56vw, 96vw" },
      { cls: "col-span-5 col-start-2 lg:col-start-auto lg:col-span-5", aspect: "aspect-[4/3]", sizes: "(min-width: 1024px) 40vw, 80vw" },
    ],
  },
  PP: {
    kinds: ["P", "P"],
    row: "items-start",
    items: [
      { cls: "col-span-3 lg:col-start-2 lg:col-span-4", aspect: "aspect-[3/4]", sizes: "(min-width: 1024px) 32vw, 48vw" },
      { cls: "col-span-3 mt-12 lg:col-start-8 lg:col-span-4 lg:mt-24", aspect: "aspect-[3/4]", sizes: "(min-width: 1024px) 32vw, 48vw" },
    ],
  },
  P: {
    kinds: ["P"],
    row: "",
    items: [{ cls: "col-span-4 col-start-2 lg:col-start-4 lg:col-span-6", aspect: "aspect-[4/5]", sizes: "(min-width: 1024px) 48vw, 64vw" }],
  },
};

/**
 * Raspoređuje fotografije u redove: redom prolazi kroz šablone i uzima prvu sledeću
 * položenu (L) ili uspravnu (P) fotografiju koja odgovara. Redosled u slajderu je redosled na strani.
 */
export function layoutGallery(photos: ProjectPhoto[]): { rows: Row[]; order: ProjectPhoto[] } {
  const queues: Record<Kind, ProjectPhoto[]> = { L: [], P: [] };
  photos.forEach((photo) => queues[kindOf(photo)].push(photo));

  const rows: Row[] = [];
  const order: ProjectPhoto[] = [];
  const take = (template: (typeof TEMPLATES)[number]) => {
    const items = template.kinds.map((kind, i) => {
      const photo = queues[kind].shift()!;
      order.push(photo);
      return { photo, index: order.length - 1, ...template.items[i] };
    });
    rows.push({ cls: template.row, items });
  };
  const fits = (kinds: Kind[]) =>
    (["L", "P"] as Kind[]).every((k) => kinds.filter((x) => x === k).length <= queues[k].length);

  let t = 0;
  let misses = 0;
  while (queues.L.length + queues.P.length > 0) {
    const template = TEMPLATES[t % TEMPLATES.length];
    t += 1;
    if (fits(template.kinds)) {
      take(template);
      misses = 0;
      continue;
    }
    misses += 1;
    if (misses < TEMPLATES.length) continue;
    // Nijedan šablon ne odgovara: ostale su samo položene ili samo uspravne.
    const rest = queues.L.length >= 2 ? FALLBACK.LL : queues.L.length === 1 ? TEMPLATES[2] : queues.P.length >= 2 ? FALLBACK.PP : FALLBACK.P;
    take(rest);
    misses = 0;
  }
  return { rows, order };
}
