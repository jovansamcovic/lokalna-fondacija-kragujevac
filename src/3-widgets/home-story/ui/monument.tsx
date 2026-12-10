import type { CSSProperties } from "react";

type Props = { className?: string; label: string };

/** Delay animacije za element (CSS promenljiva --d). */
const d = (seconds: number) => ({ "--d": `${seconds}s` }) as CSSProperties;

/**
 * Spomenik „Prekinuti let” (Peto tri) u Šumaricama, kao čist linijski crtež koji se iscrtava:
 * rimsko V čiji je desni krak prelomljen, sunce iza i tlo.
 */
export function Monument({ className = "", label }: Props) {
  return (
    <svg viewBox="0 0 400 360" role="img" aria-label={label} className={className}>
      <circle className="st-fill" style={d(0.1)} cx="262" cy="128" r="84" fill="var(--color-sun)" opacity=".85" />
      <path
        className="st-fill"
        style={d(1.7)}
        d="M178 318 L112 70 L146 62 L206 250 L262 150 L268 160 L273 147 L280 156 L287 141 L226 318 Z"
        fill="#fffdf6"
      />
      <path className="st-fill" style={d(1.6)} d="M287 141 L300 133 L239 313 L226 318 Z" fill="var(--color-peri)" opacity=".7" />
      <path className="st-draw st-draw-slow" style={d(0.2)} pathLength={1} d="M178 318 L112 70 L146 62 L206 250 L262 150" />
      <path
        className="st-draw"
        style={d(1.3)}
        pathLength={1}
        d="M262 150 L268 160 L273 147 L280 156 L287 141 L226 318 L178 318 M287 141 L300 133 L239 313 L226 318"
      />
      <path className="st-draw" style={d(0)} pathLength={1} d="M60 330 H340" />
    </svg>
  );
}
