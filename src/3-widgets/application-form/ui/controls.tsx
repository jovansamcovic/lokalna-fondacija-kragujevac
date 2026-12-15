import type { ReactNode } from "react";

// Zajednički izgled kao na sajtu (ui-pill, dugmad sa 2 px zaobljenja, tanki indigo okvir).
export const INPUT =
  "rounded-[2px] bg-[#fffdf6] px-4 py-3.5 text-[17px] font-medium text-indigo shadow-[inset_0_0_0_1.5px_rgba(36,22,110,0.22)] outline-none placeholder:text-[#8b86a8] focus:shadow-[inset_0_0_0_2px_var(--color-indigo)]";
export const LABEL = "font-cond text-[13px] font-medium tracking-[0.12em] text-peri-ink uppercase";
export const ADD = "min-h-11 self-start text-[15px] font-bold underline underline-offset-4";

export function Chip({
  selected,
  onClick,
  children,
  wide = false,
  small = false,
}: {
  selected: boolean;
  onClick: () => void;
  children: ReactNode;
  wide?: boolean;
  small?: boolean;
}) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className={[
        "rounded-[2px] text-left font-bold transition-colors",
        wide ? "flex min-h-[112px] flex-col items-start gap-3 p-4 text-[15px]" : small ? "min-h-10 px-3 py-2 text-[14px]" : "min-h-11 px-4 py-2.5 text-[15px]",
        selected
          ? "bg-indigo text-cream"
          : "bg-[#fffdf6] text-indigo shadow-[inset_0_0_0_1.5px_rgba(36,22,110,0.15)] hover:shadow-[inset_0_0_0_1.5px_var(--color-indigo)]",
      ].join(" ")}
    >
      {children}
    </button>
  );
}
