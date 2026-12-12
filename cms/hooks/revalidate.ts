import { revalidatePath } from "next/cache";
import type { CollectionAfterChangeHook, CollectionAfterDeleteHook, RequestContext } from "payload";

/**
 * Posle objave (ili brisanja) sadržaja ponovo se grade stranice sajta, na obe verzije pisma.
 * Sajt je mali, pa je najjednostavnije i najsigurnije osvežiti sve (početna broji projekte,
 * mapa ih prikazuje, stranica konkursa ih nabraja…).
 *
 * Seed skripta radi van Next-a, pa šalje `context.skipRevalidate`.
 */
function revalidateSite(context: RequestContext) {
  if (context.skipRevalidate) return;
  try {
    revalidatePath("/", "layout");
  } catch (error) {
    console.warn("[revalidate] preskočeno:", error instanceof Error ? error.message : error);
  }
}

type Versioned = { _status?: "draft" | "published" | null };

/** Nacrti ne menjaju sajt; osvežava se samo kad je dokument objavljen ili je skinut sa sajta. */
export const revalidateAfterChange: CollectionAfterChangeHook = ({ doc, previousDoc, req }) => {
  const now = (doc as Versioned)._status;
  const before = (previousDoc as Versioned | undefined)?._status;
  const versioned = now !== undefined;
  if (!versioned || now === "published" || before === "published") revalidateSite(req.context);
  return doc;
};

export const revalidateAfterDelete: CollectionAfterDeleteHook = ({ doc, req }) => {
  revalidateSite(req.context);
  return doc;
};
