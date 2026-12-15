"use server";

import {
  missingForSubmit,
  pdfFileName,
  sanitizeApplication,
} from "@/src/5-entities/application";
import { CURRENT_COMPETITION } from "@/src/5-entities/competition";

import { readFile } from "node:fs/promises";
import path from "node:path";

import { emailHtml, emailSubject, emailText, LOGO_CID } from "./email";
import { renderApplicationPdf } from "./pdf";

export type PdfResult = { ok: true; fileName: string; base64: string } | { ok: false; error: string };
export type SubmitResult = { ok: true; fileName: string } | { ok: false; error: string };

const GENERIC_ERROR = "Нешто није у реду. Покушајте поново за минут или пошаљите пријаву на office@lfkg.rs.";

/** PDF za preuzimanje pre slanja (nacrt). */
export async function downloadApplicationPdf(input: unknown): Promise<PdfResult> {
  try {
    const data = sanitizeApplication(input);
    const pdf = await renderApplicationPdf(data, { draft: true });
    return { ok: true, fileName: pdfFileName(data), base64: pdf.toString("base64") };
  } catch (error) {
    console.error("[prijava] PDF nije napravljen", error);
    return { ok: false, error: GENERIC_ERROR };
  }
}

/**
 * Šalje prijavu: napravi PDF u formatu Prijavnog formulara i pošalje ga mejlom (Resend, besplatan plan).
 * Primaoci su u APPLICATION_EMAIL_TO, a „Odgovori“ ide direktno podnosiocu.
 */
export async function submitApplication(input: unknown, honeypot = ""): Promise<SubmitResult> {
  // Botovi popune skriveno polje; pravimo se da je sve prošlo.
  if (honeypot) return { ok: true, fileName: "prijava-nosilac-projekta.pdf" };

  if (Date.now() > new Date(CURRENT_COMPETITION.deadline).getTime()) {
    return { ok: false, error: "Рок за пријаве је истекао." };
  }

  const data = sanitizeApplication(input);
  const missing = missingForSubmit(data);
  if (missing.length) return { ok: false, error: missing.join(" ") };

  const fileName = pdfFileName(data);

  try {
    const pdf = await renderApplicationPdf(data);
    const apiKey = process.env.RESEND_API_KEY;
    const to = (process.env.APPLICATION_EMAIL_TO ?? "jsamcovic1996@gmail.com")
      .split(",")
      .map((address) => address.trim())
      .filter(Boolean);

    if (!apiKey) {
      // Lokalno bez ključa: prijava se ne šalje, ali forma radi do kraja.
      if (process.env.NODE_ENV !== "production") {
        console.warn(`[prijava] RESEND_API_KEY nije podešen; mejl za ${to.join(", ")} nije poslat (${fileName}).`);
        return { ok: true, fileName };
      }
      console.error("[prijava] RESEND_API_KEY nije podešen");
      return { ok: false, error: GENERIC_ERROR };
    }

    const logo = await readFile(path.join(process.cwd(), "public", "brand", "lfkg-znak.png"));
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: process.env.APPLICATION_EMAIL_FROM ?? "Пријаве ЛФКГ <onboarding@resend.dev>",
        to,
        reply_to: data.mejl.trim(),
        subject: emailSubject(data),
        html: emailHtml(data, fileName),
        text: emailText(data, fileName),
        attachments: [
          { filename: fileName, content: pdf.toString("base64"), content_type: "application/pdf" },
          { filename: "lfkg-znak.png", content: logo.toString("base64"), content_type: "image/png", content_id: LOGO_CID },
        ],
      }),
    });

    if (!response.ok) {
      console.error("[prijava] Resend je odbio mejl", response.status, await response.text());
      return { ok: false, error: GENERIC_ERROR };
    }
    return { ok: true, fileName };
  } catch (error) {
    console.error("[prijava] slanje nije uspelo", error);
    return { ok: false, error: GENERIC_ERROR };
  }
}
