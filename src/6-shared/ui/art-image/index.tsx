import { getImageProps } from "next/image";

type Source = { url: string; alt?: string } | null | undefined;

type Props = {
  /** Slika za računar (položena). */
  desktop: Source;
  /** Slika za telefon (uspravna). Bez nje se i na telefonu koristi `desktop`. */
  mobile?: Source;
  alt: string;
  /** `sizes` za računar i za telefon. */
  sizes: { desktop: string; mobile: string };
  /** Širina od koje važi slika za računar (px). */
  breakpoint?: number;
  /** Prva slika na ekranu (hero): učitava se odmah. */
  eager?: boolean;
  className?: string;
};

/**
 * Jedna slika sa dve verzije (art direction): položena za računar, uspravna za telefon.
 * Pregledač preuzima samo onu koja mu treba. Popunjava roditelja (`position: relative`).
 */
export function ArtImage({ desktop, mobile, alt, sizes, breakpoint = 1024, eager = false, className = "" }: Props) {
  const small = mobile ?? desktop;
  const large = desktop ?? mobile;
  if (!small || !large) return null;

  const loading = eager ? ("eager" as const) : ("lazy" as const);
  const { props: largeProps } = getImageProps({ src: large.url, alt, fill: true, sizes: sizes.desktop, loading });
  const { props: smallProps } = getImageProps({ src: small.url, alt, fill: true, sizes: sizes.mobile, loading });

  return (
    <picture>
      <source media={`(min-width: ${breakpoint}px)`} srcSet={largeProps.srcSet} sizes={largeProps.sizes} />
      {/* eslint-disable-next-line jsx-a11y/alt-text -- alt dolazi iz getImageProps */}
      <img {...smallProps} fetchPriority={eager ? "high" : undefined} className={`object-cover ${className}`} />
    </picture>
  );
}
