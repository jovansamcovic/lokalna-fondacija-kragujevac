import { draftApplicationPdf } from "@/src/4-features/application-submit/server";

export const maxDuration = 30;

/** Nacrt PDF-a za dugme „Преузми PDF“ pre slanja. */
export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as { data?: unknown } | null;
  const result = await draftApplicationPdf(body?.data);
  if (!result.ok) return Response.json(result, { status: 500 });
  return new Response(new Uint8Array(result.pdf), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${result.fileName}"`,
      "Cache-Control": "no-store",
    },
  });
}
