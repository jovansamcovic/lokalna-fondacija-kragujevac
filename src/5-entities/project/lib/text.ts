import type { SerializedEditorState } from "@payloadcms/richtext-lexical/lexical";

type Node = { type?: string; text?: string; children?: Node[] };

function textOf(node: Node): string {
  if (typeof node.text === "string") return node.text;
  if (node.type === "linebreak") return " ";
  return (node.children ?? []).map(textOf).join("");
}

/** Pasusi priče kao običan tekst (za meta opis i JSON-LD). */
export function projectParagraphs(body: SerializedEditorState | null | undefined): string[] {
  const blocks = (body?.root?.children ?? []) as Node[];
  return blocks.map((block) => textOf(block).replace(/\s+/g, " ").trim()).filter(Boolean);
}
