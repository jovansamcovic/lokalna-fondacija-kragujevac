import { translit } from "../../src/6-shared/lib/translit";

/** "Бубањска чесма" → "bubanjska-cesma". Isto preslovljavanje kao na sajtu, pa bez dijakritika. */
export function slugify(text: string): string {
  return translit(text)
    .toLowerCase()
    .replace(/đ/g, "dj")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}
