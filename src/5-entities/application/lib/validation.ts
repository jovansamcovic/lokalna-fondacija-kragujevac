import { CURRENT_COMPETITION } from "@/src/5-entities/competition";

import { ASSOCIATION, HEARD } from "../model/options";
import type { ApplicationData } from "../model/types";
import { budgetTotal, formatRsd, isEmail, wordCount } from "./application";

/** Koraci forme koji se proveravaju (isti redosled kao pitanja). */
export type StepId =
  | "naziv"
  | "sazetak"
  | "tema"
  | "kraj"
  | "zajednica"
  | "ciljna"
  | "promena"
  | "plan"
  | "ukljuc"
  | "budget"
  | "oblik"
  | "trajanje"
  | "money"
  | "nastanak"
  | "team"
  | "ponos"
  | "contact"
  | "cuo";

export type Problem = { step: StepId; message: string };

/** Najmanje što se računa kao odgovor na opisno pitanje (jedna kratka rečenica). */
const MIN_TEXT = 10;
const OTHER_HEARD = HEARD[HEARD.length - 1][0];
const MAX_SUMMARY_WORDS = 350;

const filled = (value: string, min = 1) => value.trim().length >= min;
const hasNumber = (value: string) => /\d/.test(value);

/**
 * Šta nedostaje u prijavi, po koracima. Sve što Пријавни формулар traži je obavezno;
 * jedino nije: sajt/mreže, tačno mesto i dodatne napomene uz izabrane odgovore.
 * Forma ne pušta dalje dok korak nije popunjen, a server proverava sve isto pre slanja.
 */
export function applicationProblems(data: ApplicationData): Problem[] {
  const problems: Problem[] = [];
  const add = (step: StepId, message: string) => problems.push({ step, message });

  // 1 · IDEJA
  if (!filled(data.naziv, 3)) add("naziv", "Упишите назив идеје, макар неколико речи.");
  if (!filled(data.sazetak, MIN_TEXT)) add("sazetak", "Испричајте идеју у неколико реченица: ко, за кога, како и зашто.");
  else if (wordCount(data.sazetak) > MAX_SUMMARY_WORDS)
    add("sazetak", `Сажетак има ${wordCount(data.sazetak)} речи, а може највише ${MAX_SUMMARY_WORDS}. Скратите га мало.`);
  if (!data.tema) add("tema", "Изаберите главну тему ваше идеје.");
  if (!filled(data.kraj, 2)) add("kraj", "Изаберите насеље или село, или га упишите.");
  if (!filled(data.zajednica, MIN_TEXT)) add("zajednica", "Опишите ваш крај бар једном реченицом.");
  if (!data.ciljna.length) add("ciljna", "Изаберите бар једну групу којој ће бити боље.");
  if (!filled(data.promena, MIN_TEXT)) add("promena", "Напишите бар једном реченицом шта ће бити другачије.");
  if (!data.plan.some((row) => filled(row.what, 3))) add("plan", "Упишите бар један корак плана.");
  if (!data.ukljuc.length && !filled(data.ukljOpis, MIN_TEXT))
    add("ukljuc", "Изаберите бар један начин или напишите како ћете укључити друге.");

  const rows = data.budget.filter((row) => row.name.trim() || row.price);
  const total = budgetTotal(data);
  const unnamed = rows.find((row) => row.price && !row.name.trim());
  const unpriced = rows.find((row) => row.name.trim() && !(Number.parseInt(row.price, 10) > 0));
  if (!rows.length) add("budget", "Упишите бар један трошак и његов износ.");
  else if (unnamed) add("budget", "Упишите опис трошка у сваком реду који има износ.");
  else if (unpriced) add("budget", `Упишите износ за „${unpriced.name.trim()}“.`);
  else if (total < CURRENT_COMPETITION.minRsd)
    add("budget", `Укупно је ${formatRsd(total)} дин., а најмање је ${formatRsd(CURRENT_COMPETITION.minRsd)}. Додајте још трошкова.`);
  else if (total > CURRENT_COMPETITION.maxRsd)
    add("budget", `Укупно је ${formatRsd(total)} дин., а највише је ${formatRsd(CURRENT_COMPETITION.maxRsd)}. Скратите нешто.`);

  // 2 · TIM
  if (!data.oblik) add("oblik", "Изаберите да ли сте неформална група или удружење.");
  else if (!filled(data.grupa, 2)) add("oblik", "Упишите како се зовете (група или удружење).");
  if (!data.trajanje) add("trajanje", "Изаберите колико дуго радите заједно.");
  if (data.oblik === ASSOCIATION) {
    if (!hasNumber(data.b2025) || !hasNumber(data.b2026))
      add("money", "Упишите годишњи буџет удружења за 2025. и за 2026. (може и 0).");
  } else if (!data.don) add("money", "Одговорите да ли сте до сада добили неку помоћ.");
  else if (data.don === "yes" && !filled(data.donacije, 3)) add("money", "Напишите шта сте добили и од кога.");
  if (!filled(data.nastanak, MIN_TEXT)) add("nastanak", "Напишите бар једном реченицом како сте се скупили.");

  if (!data.adult)
    add("team", "У тиму мора бити бар једна пунолетна особа (18 или више година). Она је одговорна за пројекат. Ако је имате, означите квадратић.");
  const members = Number.parseInt(data.broj, 10) || 0;
  if (!members) add("team", "Упишите колико вас је у тиму.");
  else if (data.oblik !== ASSOCIATION && members < 3) add("team", "Неформална група мора имати бар 3 члана.");
  else if (!data.zene || !data.muski) add("team", "Упишите колико је жена и мушкараца у тиму (може и 0).");
  else if (!filled(data.zanimanja, 3)) add("team", "Упишите чиме се бавите.");
  else if (!data.odluka) add("team", "Изаберите како одлучујете.");
  if (!filled(data.ponos, MIN_TEXT)) add("ponos", "Напишите бар једном реченицом на шта сте поносни или шта сте договорили.");

  // 3 · KONTAKT
  if (!filled(data.ime, 3)) add("contact", "Упишите име и презиме контакт особе.");
  else if (!/\d{6,}/.test(data.tel.replace(/\D/g, ""))) add("contact", "Упишите број телефона, да можемо да вас позовемо.");
  else if (!isEmail(data.mejl)) add("contact", "Мејл не изгледа исправно. Проверите да ли има @ и тачку, нпр. ime@primer.rs.");
  if (!data.cuo.length) add("cuo", "Изаберите како сте чули за конкурс.");
  else if (data.cuo.includes(OTHER_HEARD) && !filled(data.cuoOpis, 2)) add("cuo", "Напишите одакле сте чули за конкурс.");

  return problems;
}

/** Prva poruka za dati korak (prazno = korak je popunjen). */
export const stepProblem = (data: ApplicationData, step: StepId) =>
  applicationProblems(data).find((problem) => problem.step === step)?.message ?? "";

/** Sve poruke, za proveru na serveru pre slanja (prazno = može da se pošalje). */
export const missingForSubmit = (data: ApplicationData) => applicationProblems(data).map((problem) => problem.message);
