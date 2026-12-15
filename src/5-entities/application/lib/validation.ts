import { CURRENT_COMPETITION } from "@/src/5-entities/competition";

import { ASSOCIATION, HEARD } from "../model/options";
import type { ApplicationData } from "../model/types";
import { budgetTotal, filledMembers, formatRsd, isEmail, itemTotal, teamStats, wordCount } from "./application";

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
 * jedino nije: naziv grupe, sajt/mreže, tačno mesto i dodatne napomene uz izabrane odgovore.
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
  const steps = data.plan.filter((step) => step.title.trim() || step.desc.trim() || step.months.length);
  const stepNo = (step: (typeof steps)[number]) => data.plan.indexOf(step) + 1;
  const noTitle = steps.find((step) => !filled(step.title, 3));
  const noDesc = steps.find((step) => !filled(step.desc, MIN_TEXT));
  const noMonth = steps.find((step) => !step.months.length);
  if (!steps.length) add("plan", "Додајте бар један корак плана.");
  else if (noTitle) add("plan", `Упишите кратко шта радите у кораку ${stepNo(noTitle)}.`);
  else if (noDesc) add("plan", `Опишите корак ${stepNo(noDesc)} бар једном реченицом.`);
  else if (noMonth) add("plan", `Изаберите месец за корак ${stepNo(noMonth)}.`);
  if (!data.ukljuc.length && !filled(data.ukljOpis, MIN_TEXT))
    add("ukljuc", "Изаберите бар један начин или напишите како ћете укључити друге.");

  const items = data.budget.filter((item) => item.name.trim() || item.why.trim() || item.cat || item.price);
  const total = budgetTotal(data);
  const itemNo = (item: (typeof items)[number]) => data.budget.indexOf(item) + 1;
  const noCat = items.find((item) => !item.cat);
  const noName = items.find((item) => !filled(item.name, 2));
  const noWhy = items.find((item) => !filled(item.why, 3));
  const noPrice = items.find((item) => !itemTotal(item));
  if (!items.length) add("budget", "Додајте бар један трошак.");
  else if (noCat) add("budget", `Изаберите шта је трошак ${itemNo(noCat)} (материјал, алат, штампа…).`);
  else if (noName) add("budget", `Упишите назив трошка ${itemNo(noName)}.`);
  else if (noWhy) add("budget", `Напишите за шта вам треба трошак ${itemNo(noWhy)}.`);
  else if (noPrice) add("budget", `Упишите цену за трошак ${itemNo(noPrice)}.`);
  else if (total < CURRENT_COMPETITION.minRsd)
    add("budget", `Укупно је ${formatRsd(total)} дин., а најмање је ${formatRsd(CURRENT_COMPETITION.minRsd)}. Додајте још трошкова.`);
  else if (total > CURRENT_COMPETITION.maxRsd)
    add("budget", `Укупно је ${formatRsd(total)} дин., а највише је ${formatRsd(CURRENT_COMPETITION.maxRsd)}. Скратите нешто.`);

  // 2 · TIM
  if (!data.oblik) add("oblik", "Изаберите да ли сте неформална група или удружење.");
  if (!data.trajanje) add("trajanje", "Изаберите колико дуго радите заједно.");
  if (data.oblik === ASSOCIATION) {
    if (!hasNumber(data.b2025) || !hasNumber(data.b2026))
      add("money", "Упишите годишњи буџет удружења за 2025. и за 2026. (може и 0).");
  } else if (!data.don) add("money", "Одговорите да ли сте до сада добили неку помоћ.");
  else if (data.don === "yes" && !filled(data.donacije, 3)) add("money", "Напишите шта сте добили и од кога.");
  if (!filled(data.nastanak, MIN_TEXT)) add("nastanak", "Напишите бар једном реченицом како сте се скупили.");

  const members = filledMembers(data);
  const stats = teamStats(data);
  const memberNo = (member: (typeof members)[number]) => data.members.indexOf(member) + 1;
  const noMemberName = members.find((m) => !filled(m.name, 2));
  const noAge = members.find((m) => !m.age);
  const noGender = members.find((m) => !m.gender);
  const noJob = members.find((m) => !m.jobKind);
  if (data.oblik !== ASSOCIATION && stats.count < 3) add("team", `Неформална група мора имати бар 3 члана (сада ${stats.count}).`);
  else if (!stats.count) add("team", "Додајте бар једног члана тима.");
  else if (noMemberName) add("team", `Упишите име члана ${memberNo(noMemberName)}.`);
  else if (noAge) add("team", `Изаберите узраст за: ${noAge.name.trim()}.`);
  else if (noGender) add("team", `Изаберите пол за: ${noGender.name.trim()}.`);
  else if (noJob) add("team", `Изаберите чиме се бави: ${noJob.name.trim()}.`);
  else if (!stats.adults) add("team", "У тиму мора бити бар једна пунолетна особа (18+). Она је одговорна за пројекат.");
  else if (!data.odluka) add("team", "Изаберите како се договарате.");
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
