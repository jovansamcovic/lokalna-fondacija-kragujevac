import { sendApplication } from "@/src/4-features/application-submit/server";

// PDF + slanje mejla traje nekoliko sekundi; fontovi za PDF su uključeni preko next.config (outputFileTracingIncludes).
export const maxDuration = 30;

/** Slanje prijave sa /konkurs/prijava. Telo: { data, website } (website je zamka za botove). */
export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as { data?: unknown; website?: unknown } | null;
  const result = await sendApplication(body?.data, typeof body?.website === "string" ? body.website : "");
  return Response.json(result, { status: result.ok ? 200 : 400 });
}
