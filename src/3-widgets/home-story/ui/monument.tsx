import type { CSSProperties } from "react";

type Props = { className?: string; label: string };

/** Delay animacije za element (CSS promenljiva --d). */
const d = (seconds: number) => ({ "--d": `${seconds}s` }) as CSSProperties;

/**
 * Spomenik „Prekinuti let” (Peto tri) u Šumaricama, kao linijski crtež koji se iscrtava:
 * prvo obrisi, zatim boje. Rimsko V čiji je desni krak prelomljen.
 */
export function Monument({ className = "", label }: Props) {
  return (
    <svg viewBox="0 0 400 360" role="img" aria-label={label} className={className}>
      {/* sunce iza spomenika */}
      <circle className="st-fill" style={d(0.1)} cx="262" cy="128" r="84" fill="var(--color-sun)" />
      {/* brdo Šumarica */}
      <path
        className="st-fill"
        style={d(1.9)}
        d="M0 330 C 80 296, 170 300, 220 306 S 340 296, 400 316 V360 H0Z"
        fill="var(--color-leaf)"
      />

      {/* bočne strane (debljina betona) */}
      <path
        className="st-fill"
        style={d(1.6)}
        d="M112 70 L146 62 L160 55 L127 63 Z M287 141 L300 133 L239 313 L226 318 Z M262 150 L270 144 L276 152 L268 160 Z"
        fill="var(--color-peri)"
      />
      <path
        className="st-draw"
        style={d(1.2)}
        pathLength={1}
        d="M112 70 L127 63 L160 55 L146 62 M287 141 L300 133 L239 313 L226 318"
      />

      {/* lice spomenika */}
      <path
        className="st-fill"
        style={d(1.5)}
        d="M178 318 L112 70 L146 62 L206 250 L262 150 L268 160 L273 147 L280 156 L287 141 L226 318 Z"
        fill="#fffdf6"
      />
      <path
        className="st-draw st-draw-slow"
        style={d(0.25)}
        pathLength={1}
        d="M178 318 L112 70 L146 62 L206 250 L262 150"
      />
      {/* prelomljeni krak */}
      <path
        className="st-draw"
        style={d(1.35)}
        pathLength={1}
        d="M262 150 L268 160 L273 147 L280 156 L287 141 L226 318 L178 318"
      />
      {/* pukotine na prelomu */}
      <path className="st-draw" style={d(1.9)} pathLength={1} d="M270 157 l-5 12 M279 154 l-3 10" />

      {/* postolje */}
      <path className="st-draw" style={d(1.7)} pathLength={1} d="M150 326 H258 M164 318 H246" />
      <path className="st-draw" style={d(0)} pathLength={1} d="M14 336 H386" />
    </svg>
  );
}
