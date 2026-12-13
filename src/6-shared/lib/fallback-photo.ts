/**
 * Zamenske naslovne za projekat bez fotografije: ploča u boji fondacije sa suncem
 * (public/bez-fotografije). Boja ide po rednom broju projekta, u krug, pa susedni
 * projekti bez slike nisu iste boje.
 */
const COLORS = ["indigo", "narandzasta", "lavanda", "zalfija"] as const;

export function fallbackPhoto(index: number) {
  const color = COLORS[((index % COLORS.length) + COLORS.length) % COLORS.length];
  return {
    desktop: { url: `/bez-fotografije/landscape-${color}.png` },
    mobile: { url: `/bez-fotografije/portrait-${color}.png` },
  };
}
