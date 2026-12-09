/** Ukrasni oblici sa plakata fondacije: žuta mrlja, cvetić, zvezdica, strelice, čioda. */

type Props = { className?: string };

export function Blob({ className = "" }: Props) {
  return (
    <svg aria-hidden="true" viewBox="0 0 800 700" className={className}>
      <path
        d="M420 20c120-20 200 60 250 150s110 160 60 270-190 160-300 230-230 40-300-60S-20 420 40 300 300 40 420 20z"
        fill="currentColor"
      />
    </svg>
  );
}

export function Flower({ className = "" }: Props) {
  return (
    <svg aria-hidden="true" viewBox="0 0 100 100" className={className}>
      <g fill="currentColor">
        {[
          [50, 22], [50, 78], [22, 50], [78, 50], [30, 30], [70, 30], [30, 70], [70, 70],
        ].map(([cx, cy]) => (
          <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="18" />
        ))}
      </g>
    </svg>
  );
}

export function Burst({ className = "" }: Props) {
  const rays = Array.from({ length: 16 }, (_, i) => (i * Math.PI) / 8);
  return (
    <svg aria-hidden="true" viewBox="0 0 120 120" className={className}>
      <g stroke="currentColor" strokeWidth="3.5" strokeLinecap="round">
        {rays.map((a) => (
          <line
            key={a}
            x1={60 + Math.cos(a) * 18}
            y1={60 + Math.sin(a) * 18}
            x2={60 + Math.cos(a) * 54}
            y2={60 + Math.sin(a) * 54}
          />
        ))}
      </g>
    </svg>
  );
}

export function Chevrons({ className = "" }: Props) {
  return (
    <svg aria-hidden="true" viewBox="0 0 160 40" className={className}>
      <g fill="none" stroke="currentColor" strokeWidth="3">
        {[5, 45, 85, 125].map((x) => (
          <path key={x} d={`M${x} 5l18 15-18 15`} />
        ))}
      </g>
    </svg>
  );
}

export function Pin({ className = "" }: Props) {
  return (
    <svg aria-hidden="true" viewBox="0 0 60 60" className={className}>
      <circle cx="34" cy="20" r="13" fill="#f8f5ec" stroke="#24166e" strokeWidth="2.5" />
      <path d="M27 29 L12 50" stroke="#24166e" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}
