import type { ApplicationData } from "@/src/5-entities/application";

export type SubmitResult = { ok: true; fileName: string } | { ok: false; error: string };

const OFFLINE = "Нема везе са интернетом. Проверите везу и покушајте поново; све што сте уписали је сачувано.";

/** Šalje prijavu (app/api/prijava): server pravi PDF i šalje ga mejlom. */
export async function submitApplication(data: ApplicationData, website = ""): Promise<SubmitResult> {
  try {
    const response = await fetch("/api/prijava/", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ data, website }),
    });
    const result = (await response.json().catch(() => null)) as SubmitResult | null;
    return result ?? { ok: false, error: `Нешто није у реду (HTTP_${response.status}). Покушајте поново за минут.` };
  } catch {
    return { ok: false, error: OFFLINE };
  }
}

/** Preuzima PDF prijave (app/api/prijava/pdf) i nudi ga kao fajl; posle slanja bez oznake „нацрт“. */
export async function downloadApplicationPdf(data: ApplicationData, { sent = false } = {}): Promise<{ ok: true } | { ok: false; error: string }> {
  try {
    const response = await fetch("/api/prijava/pdf/", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ data, sent }),
    });
    if (!response.ok) {
      const result = (await response.json().catch(() => null)) as { error?: string } | null;
      return { ok: false, error: result?.error ?? `Нешто није у реду (HTTP_${response.status}).` };
    }
    const name = /filename="([^"]+)"/.exec(response.headers.get("Content-Disposition") ?? "")?.[1] ?? "prijava-nosilac-projekta.pdf";
    const url = URL.createObjectURL(await response.blob());
    const link = document.createElement("a");
    link.href = url;
    link.download = name;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 10_000);
    return { ok: true };
  } catch {
    return { ok: false, error: OFFLINE };
  }
}
