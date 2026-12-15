import "server-only";

import {
  applicantName,
  budgetTotal,
  formatRsd,
  type ApplicationData,
} from "@/src/5-entities/application";
import { CURRENT_COMPETITION } from "@/src/5-entities/competition";
import { ORG, SITE_URL } from "@/src/6-shared/config";

/** Znak fondacije ide uz mejl kao ugrađena slika (cid), pa se vidi i bez spoljnih linkova. */
export const LOGO_CID = "lfkg-znak";

const esc = (value: string) =>
  value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const or = (value: string) => value.trim() || "—";

/** Redovi „ko se prijavljuje“ u mejlu. */
function rows(data: ApplicationData): [string, string][] {
  return [
    ["Носилац пројекта", or(applicantName(data))],
    ["Облик", or(data.oblik)],
    ["Контакт особа", or(data.ime)],
    ["Телефон", or(data.tel)],
    ["Мејл", or(data.mejl)],
    ["Крај", or([data.kraj, data.mesto].filter((x) => x.trim()).join(" – "))],
    ["Назив идеје", or(data.naziv)],
    ["Тема", or(data.tema)],
    ["Тражени износ", `${formatRsd(budgetTotal(data))} РСД`],
  ];
}

export function emailSubject(data: ApplicationData): string {
  return `Пријава на конкурс ${String(CURRENT_COMPETITION.number).padStart(2, "0")} путем сајта – ${applicantName(data) || "нова пријава"}`;
}

/** Обичан текст, за програме који не приказују HTML. */
export function emailText(data: ApplicationData, fileName: string): string {
  return [
    "Нова пријава на конкурс путем сајта lfkg.rs.",
    "",
    ...rows(data).map(([label, value]) => `${label}: ${value}`),
    "",
    data.sazetak.trim() ? `Укратко: ${data.sazetak.trim()}` : "",
    "",
    `PDF пријаве је у прилогу (${fileName}).`,
  ].join("\n");
}

/**
 * HTML mejl u estetici sajta: krem pozadina, indigo tekst, naslov u dva tona,
 * mali Oswald natpis i tanke linije. Tabele i inline stilovi zbog mejl programa.
 */
export function emailHtml(data: ApplicationData, fileName: string): string {
  const cond = "font-family:Oswald,'Arial Narrow',Arial,sans-serif;font-size:13px;letter-spacing:2px;text-transform:uppercase;color:#5f6fb5;";
  const sans = "font-family:Montserrat,Arial,Helvetica,sans-serif;";
  const number = String(CURRENT_COMPETITION.number).padStart(2, "0");
  const summary = data.sazetak.trim();

  const tableRows = rows(data)
    .map(
      ([label, value]) => `
        <tr>
          <td style="${sans}padding:10px 0;border-top:1px solid #e9e7e2;width:150px;vertical-align:top;font-size:13px;font-weight:700;color:#4a3f86;">${esc(label)}</td>
          <td style="${sans}padding:10px 0;border-top:1px solid #e9e7e2;vertical-align:top;font-size:15px;font-weight:600;color:#24166e;">${esc(value)}</td>
        </tr>`,
    )
    .join("");

  return `<!doctype html>
<html lang="sr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(emailSubject(data))}</title>
</head>
<body style="margin:0;padding:0;background:#f8f5ec;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f8f5ec;">
  <tr><td align="center" style="padding:32px 16px;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;">
      <tr><td style="padding:0 4px 24px;">
        <table role="presentation" cellpadding="0" cellspacing="0"><tr>
          <td style="padding-right:10px;"><img src="cid:${LOGO_CID}" width="40" height="40" alt="" style="display:block;"></td>
          <td style="${sans}font-size:12px;line-height:1.1;font-weight:800;color:#24166e;">Локална фондација<br><span style="font-size:17px;">Крагујевац</span></td>
        </tr></table>
      </td></tr>
      <tr><td style="background:#ffffff;padding:36px 32px 30px;">
        <p style="${cond}margin:0 0 14px;">
          <span style="display:inline-block;width:8px;height:8px;border-radius:50%;background:#4f9a5a;margin-right:6px;"></span>Конкурс ${number} · пријава преко сајта
        </p>
        <h1 style="${sans}margin:0;font-size:30px;line-height:1.1;font-weight:800;letter-spacing:-0.5px;color:#24166e;">
          Нова пријава на конкурс <span style="color:#5f6fb5;">путем сајта.</span>
        </h1>
        <p style="${sans}margin:16px 0 22px;font-size:15px;line-height:1.6;color:#4a3f86;">
          Преко формулара на lfkg.rs управо је стигла пријава. Ево ко се пријављује:
        </p>
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0">${tableRows}
        </table>
        ${
          summary
            ? `<p style="${cond}margin:26px 0 8px;">Идеја укратко</p>
        <p style="${sans}margin:0;padding:14px 16px;background:#f8f5ec;font-size:14px;line-height:1.6;color:#24166e;white-space:pre-line;">${esc(summary)}</p>`
            : ""
        }
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:26px;">
          <tr>
            <td style="width:4px;background:#f4cf63;"></td>
            <td style="${sans}padding:12px 16px;background:#fdf6df;font-size:14px;line-height:1.5;color:#24166e;">
              <strong>PDF пријаве је у прилогу испод</strong> (${esc(fileName)}), у формату Пријавног формулара.
              ${data.mejl.trim() ? `Одговор на овај мејл стиже директно подносиоцу (${esc(data.mejl.trim())}).` : ""}
            </td>
          </tr>
        </table>
      </td></tr>
      <tr><td style="${sans}padding:18px 4px;font-size:12px;line-height:1.6;color:#4a3f86;">
        ${esc(ORG.name)} · <a href="mailto:${ORG.email}" style="color:#24166e;font-weight:700;">${ORG.email}</a> · <a href="${SITE_URL}" style="color:#24166e;font-weight:700;">lfkg.rs</a>
      </td></tr>
    </table>
  </td></tr>
</table>
</body>
</html>`;
}
