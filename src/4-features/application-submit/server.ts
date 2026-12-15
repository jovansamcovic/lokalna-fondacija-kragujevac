import "server-only";

import { readFile } from "node:fs/promises";
import path from "node:path";

import {
  missingForSubmit,
  pdfFileName,
  sanitizeApplication,
} from "@/src/5-entities/application";
import { CURRENT_COMPETITION } from "@/src/5-entities/competition";

import { emailHtml, emailSubject, emailText, LOGO_CID } from "./email";
import { renderApplicationPdf } from "./pdf";

export type PdfResult = { ok: true; fileName: string; pdf: Buffer } | { ok: false; error: string };
import type { SubmitResult } from "./api";

export type { SubmitResult };

/** Poruka za korisnika; kratka šifra (npr. PDF, MAIL_403) pomaže da se u logu nađe uzrok. */
const failed = (code: string) =>
  `Нешто није у реду (${code}). Покушајте поново за минут или пошаљите пријаву на office@lfkg.rs.`;

/** PDF za preuzimanje: pre slanja nacrt, posle slanja bez te oznake. */
export async function draftApplicationPdf(input: unknown, { draft = true } = {}): Promise<PdfResult> {
  try {
    const data = sanitizeApplication(input);
    const pdf = await renderApplicationPdf(data, { draft });
    return { ok: true, fileName: pdfFileName(data), pdf };
  } catch (error) {
    console.error("[prijava] PDF nije napravljen", error);
    return { ok: false, error: failed("PDF") };
  }
}

/**
 * Šalje prijavu (poziva je app/api/prijava): napravi PDF u formatu Prijavnog formulara i pošalje ga mejlom (Resend, besplatan plan).
 * Primaoci su u APPLICATION_EMAIL_TO, a „Odgovori“ ide direktno podnosiocu.
 */
export async function sendApplication(input: unknown, honeypot = ""): Promise<SubmitResult> {
  // Botovi popune skriveno polje; pravimo se da je sve prošlo.
  if (honeypot) return { ok: true, fileName: "prijava-nosilac-projekta.pdf" };

  if (Date.now() > new Date(CURRENT_COMPETITION.deadline).getTime()) {
    return { ok: false, error: "Рок за пријаве је истекао." };
  }

  const data = sanitizeApplication(input);
  const missing = missingForSubmit(data);
  if (missing.length) return { ok: false, error: missing[0] };

  const fileName = pdfFileName(data);

  let pdf: Buffer;
  try {
    pdf = await renderApplicationPdf(data);
  } catch (error) {
    console.error("[prijava] PDF nije napravljen", error);
    return { ok: false, error: failed("PDF") };
  }

  const apiKey = process.env.RESEND_API_KEY;
  const to = (process.env.APPLICATION_EMAIL_TO || "jsamcovic1996@gmail.com")
    .split(",")
    .map((address) => address.trim())
    .filter(Boolean);

  if (!apiKey) {
    // Lokalno bez ključa: prijava se ne šalje, ali forma radi do kraja.
    if (process.env.NODE_ENV !== "production") {
      console.warn(`[prijava] RESEND_API_KEY nije podešen; mejl za ${to.join(", ")} nije poslat (${fileName}).`);
      return { ok: true, fileName };
    }
    console.error("[prijava] RESEND_API_KEY nije podešen na serveru");
    return { ok: false, error: failed("MAIL_KEY") };
  }

  // Znak fondacije u zaglavlju mejla; bez njega mejl i dalje ide.
  const attachments: Record<string, string>[] = [
    { filename: fileName, content: pdf.toString("base64"), content_type: "application/pdf" },
  ];
  try {
    const logo = await readFile(path.join(process.cwd(), "public", "brand", "lfkg-znak.png"));
    attachments.push({ filename: "lfkg-znak.png", content: logo.toString("base64"), content_type: "image/png", content_id: LOGO_CID });
  } catch {
    console.warn("[prijava] znak fondacije nije pronađen, mejl ide bez njega");
  }

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: process.env.APPLICATION_EMAIL_FROM || "Пријаве ЛФКГ <onboarding@resend.dev>",
        to,
        reply_to: data.mejl.trim(),
        subject: emailSubject(data),
        html: emailHtml(data, fileName),
        text: emailText(data, fileName),
        attachments,
      }),
    });

    if (!response.ok) {
      // Najčešće: 403 „You can only send testing emails to your own email address“ (domen nije verifikovan)
      // ili 401/403 zbog pogrešnog ključa. Ceo odgovor je u logu funkcije na Vercelu.
      console.error("[prijava] Resend je odbio mejl", response.status, await response.text());
      return { ok: false, error: failed(`MAIL_${response.status}`) };
    }
    return { ok: true, fileName };
  } catch (error) {
    console.error("[prijava] Resend nije dostupan", error);
    return { ok: false, error: failed("MAIL_NET") };
  }
}
