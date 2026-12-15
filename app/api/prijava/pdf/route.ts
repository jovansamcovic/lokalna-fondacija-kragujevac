import { draftApplicationPdf } from "@/src/4-features/application-submit/server";

export const maxDuration = 30;

/** PDF za „Преузми PDF“: pre slanja nacrt, posle slanja (sent: true) isti kao poslati. */
export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as { data?: unknown; sent?: unknown } | null;
  const result = await draftApplicationPdf(body?.data, { draft: body?.sent !== true });
  if (!result.ok) return Response.json(result, { status: 500 });
  return new Response(new Uint8Array(result.pdf), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${result.fileName}"`,
      "Cache-Control": "no-store",
    },
  });
}
