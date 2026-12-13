import type { ComponentProps } from "react";

import { Link } from "@/src/i18n/navigation";

const VARIANTS = {
  dark: "bg-indigo text-cream hover:bg-indigo-700",
  sun: "bg-sun text-indigo hover:bg-[#f0c443]",
  orange: "bg-orange text-indigo hover:bg-[#e68848]",
  outline: "text-indigo shadow-[inset_0_0_0_1.5px_var(--color-indigo)] hover:bg-indigo hover:text-cream",
} as const;

type Variant = keyof typeof VARIANTS;

export const buttonClass = (variant: Variant = "dark", extra = "") =>
  [
    "inline-flex min-h-[52px] items-center justify-center gap-2 rounded-[2px] px-6 text-[16px] font-extrabold no-underline transition-[background-color,color,transform] hover:-translate-y-0.5",
    VARIANTS[variant],
    extra,
  ].join(" ");

type Props = ComponentProps<typeof Link> & { variant?: Variant };

/** Dugme-link unutar sajta (prati izabrano pismo). */
export function ButtonLink({ variant = "dark", className = "", ...props }: Props) {
  return <Link {...props} className={buttonClass(variant, className)} />;
}
