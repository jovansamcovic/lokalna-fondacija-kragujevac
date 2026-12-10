import type { CSSProperties } from "react";

type Props = { className?: string; label: string };

/** Delay animacije za element (CSS promenljiva --d). */
const d = (seconds: number) => ({ "--d": `${seconds}s` }) as CSSProperties;

// Oblik prema fotografiji spomenika: dva široka krila (oko dvaput šira nego visoka), ravne gornje ivice,
// oštri vrhovi levo i desno. Desno krilo je više, a na njegovoj unutrašnjoj strani štrči odlomljeni komad.
const FRONT =
  "M170 290 L20 178 L142 186 L183 267 Z M183 267 L172 202 L220 184 L243 126 L380 136 L202 290 Z M170 290 L183 267 L202 290 Z";
const SIDE = "M20 178 L170 290 L161 290 L16 184 Z M380 136 L202 290 L212 290 L387 140 Z";
const OUTLINE = "M170 290 L20 178 L142 186 L183 267 L172 202 L220 184 L243 126 L380 136 L202 290 L170 290";
const SIDE_LINE = "M20 178 L16 184 L161 290 M380 136 L387 140 L212 290";

/**
 * Spomenik „Prekinuti let” (Peto tri) u Šumaricama: olovka iscrta krila, iza izađe sunce,
 * pa se lica krila popune belim, a bočne strane peri bojom.
 */
export function Monument({ className = "", label }: Props) {
  return (
    <svg viewBox="0 72 400 228" role="img" aria-label={label} className={className}>
      <circle className="st-fill" style={d(0.2)} cx="194" cy="128" r="46" fill="var(--color-sun)" />
      <path className="st-fill" style={d(1.5)} d={SIDE} fill="var(--color-peri)" />
      <path className="st-fill" style={d(1.4)} d={FRONT} fill="#fffdf6" />
      <path className="st-draw st-draw-slow" style={d(0.1)} pathLength={1} d={OUTLINE} />
      <path className="st-draw" style={d(1.6)} pathLength={1} d={SIDE_LINE} />
      <path className="st-draw" style={d(0)} pathLength={1} d="M20 290 H380" />
    </svg>
  );
}
