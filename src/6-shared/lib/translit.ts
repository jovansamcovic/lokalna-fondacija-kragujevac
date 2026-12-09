/**
 * Preslovljavanje srpske ćirilice u latinicu. Latinična slova (imena firmi, mejlovi, linkovi)
 * ostaju kakva jesu, pa se tekst piše jednom, na ćirilici.
 */
const MAP: Record<string, string> = {
  а: "a", б: "b", в: "v", г: "g", д: "d", ђ: "đ", е: "e", ж: "ž", з: "z", и: "i",
  ј: "j", к: "k", л: "l", љ: "lj", м: "m", н: "n", њ: "nj", о: "o", п: "p", р: "r",
  с: "s", т: "t", ћ: "ć", у: "u", ф: "f", х: "h", ц: "c", ч: "č", џ: "dž", ш: "š",
};

const DIGRAPHS: Record<string, [string, string]> = {
  Љ: ["Lj", "LJ"],
  Њ: ["Nj", "NJ"],
  Џ: ["Dž", "DŽ"],
};

export function translit(text: string): string {
  let out = "";
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    const lower = ch.toLowerCase();
    const latin = MAP[lower];

    if (latin === undefined) {
      out += ch;
      continue;
    }
    if (ch === lower) {
      out += latin;
      continue;
    }
    const digraph = DIGRAPHS[ch];
    if (digraph) {
      // Ako je i susedno slovo veliko (НАСЛОВ), ceo digraf je veliki: LJ, NJ, DŽ.
      const next = text[i + 1] ?? "";
      const prev = text[i - 1] ?? "";
      const isCapsWord = (next && next !== next.toLowerCase()) || (prev && prev !== prev.toLowerCase());
      out += isCapsWord ? digraph[1] : digraph[0];
      continue;
    }
    out += latin.toUpperCase();
  }
  return out;
}

export function translitDeep<T>(value: T): T {
  if (typeof value === "string") return translit(value) as T;
  if (Array.isArray(value)) return value.map(translitDeep) as T;
  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value).map(([key, inner]) => [key, translitDeep(inner)]),
    ) as T;
  }
  return value;
}

/** Tekst u pismu stranice: ćirilica ostaje, za sr-Latn se preslovljava. */
export function inScript<T>(locale: string, value: T): T {
  return locale === "sr-Latn" ? translitDeep(value) : value;
}
