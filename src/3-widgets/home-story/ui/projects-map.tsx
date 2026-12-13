"use client";

import "maplibre-gl/dist/maplibre-gl.css";
import type { ExpressionSpecification } from "maplibre-gl";

import { useLocale, useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";

import type { StoryProject } from "../model/types";

/**
 * Besplatna mapa: OpenStreetMap podaci preko OpenFreeMap (bez ključa, bez registracije, bez kolačića),
 * prikazana bibliotekom MapLibre. Stil „positron“ je svetao i miran, da se ističu pinovi projekata.
 */
const STYLE_URL = "https://tiles.openfreemap.org/styles/positron";

/**
 * Uklapanje projekata u kadar. maxZoom: sa jednim projektom (ili više na istom mestu) mapa bi
 * inače otišla na najveće uvećanje i prikazala samo sivu površinu bez ulica.
 */
const FIT = { padding: { top: 56, right: 40, bottom: 40, left: 40 }, maxZoom: 14 };

/** Boje pinova, iste kao polaroidi i zrna (Tailwind klase → CSS promenljive). */
const PIN_COLORS: Record<string, string> = {
  "bg-peri": "var(--color-peri)",
  "bg-orange": "var(--color-orange)",
  "bg-leaf": "var(--color-leaf)",
  "bg-sun": "var(--color-sun)",
};

type Props = {
  projects: StoryProject[];
  onSelect: (project: StoryProject) => void;
  className?: string;
  /**
   * Jedan prst / točkić ne pomeraju mapu (dva prsta / Ctrl + točkić da), da tok stranice ostane miran.
   * Na stranici koja je sama mapa to se isključuje.
   */
  cooperative?: boolean;
  /** Prazan prostor oko projekata pri uklapanju u kadar (px), prema širini mape; npr. mesto za panele. */
  fitPadding?: (width: number) => Padding;
};

type Padding = { top: number; right: number; bottom: number; left: number };

/** Mapa sa podržanim projektima. Ako se mapa ne učita (nema mreže), prikazuje spisak mesta. */
export function ProjectsMap({ projects, onSelect, className = "", cooperative = true, fitPadding }: Props) {
  const t = useTranslations("Story.map");
  const locale = useLocale();
  const box = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);
  const mapped = projects.filter((p) => p.position);
  // Najsvežija funkcija za klik, bez ponovnog pravljenja mape.
  const selectRef = useRef(onSelect);
  useEffect(() => {
    selectRef.current = onSelect;
  }, [onSelect]);

  useEffect(() => {
    const container = box.current;
    if (!container || mapped.length === 0) return;
    const fitFor = (width: number) => ({ ...FIT, ...(fitPadding && { padding: fitPadding(width) }) });
    let cancelled = false;
    let cleanup = () => {};

    import("maplibre-gl").then((maplibregl) => {
      if (cancelled) return;
      // Worker je u public/ (vidi scripts/copy-maplibre-worker.mjs); bundler ne zna da ga nađe sam.
      maplibregl.setWorkerUrl(`/maplibre-gl-worker.mjs?v=${maplibregl.getVersion()}`);
      const bounds = new maplibregl.LngLatBounds();
      mapped.forEach((p) => bounds.extend([p.position!.lng, p.position!.lat]));

      const map = new maplibregl.Map({
        container,
        style: STYLE_URL,
        bounds,
        fitBoundsOptions: fitFor(container.clientWidth),
        cooperativeGestures: cooperative,
        attributionControl: { compact: true },
        dragRotate: false,
        pitchWithRotate: false,
      });
      map.touchZoomRotate.disableRotation();
      map.addControl(new maplibregl.NavigationControl({ showCompass: false }), "top-right");

      // Ako mapa ne stigne da se učita (nema mreže, servis nedostupan), prikaži spisak mesta.
      const timeout = window.setTimeout(() => {
        if (!map.loaded()) setFailed(true);
      }, 10000);

      map.on("load", () => {
        window.clearTimeout(timeout);
        // Atribucija ostaje kao mala „i” ikonica i ne prekriva mapu na telefonu.
        container.querySelector(".maplibregl-ctrl-attrib")?.classList.remove("maplibregl-compact-show");
        container.querySelector(".maplibregl-ctrl-attrib")?.removeAttribute("open");
        // Nazivi ulica i mesta na pismu stranice (ćirilica / latinica), gde postoje u OSM podacima.
        const field: ExpressionSpecification =
          locale === "sr-Latn"
            ? ["coalesce", ["get", "name:sr-Latn"], ["get", "name:latin"], ["get", "name"]]
            : ["coalesce", ["get", "name:sr"], ["get", "name"]];
        for (const layer of map.getStyle().layers ?? []) {
          if (layer.type === "symbol" && layer.layout && "text-field" in layer.layout) {
            try {
              map.setLayoutProperty(layer.id, "text-field", field);
            } catch {
              /* sloj bez naziva – preskoči */
            }
          }
        }
      });

      const markers = mapped.map((p) => {
        const el = document.createElement("button");
        el.type = "button";
        el.className = "st-pin";
        el.style.background = PIN_COLORS[p.color] ?? "var(--color-sun)";
        el.textContent = p.number;
        el.title = `${p.title} · ${p.place}`;
        el.setAttribute("aria-label", `${p.number}: ${p.title}`);
        el.addEventListener("click", (e) => {
          e.stopPropagation();
          selectRef.current(p);
        });
        return new maplibregl.Marker({ element: el }).setLngLat([p.position!.lng, p.position!.lat]).addTo(map);
      });

      // Kad se promeni veličina (okretanje telefona), ponovo uklopi sve projekte u kadar.
      const observer = new ResizeObserver(() => {
        map.resize();
        map.fitBounds(bounds, { ...fitFor(container.clientWidth), animate: false });
      });
      observer.observe(container);

      cleanup = () => {
        window.clearTimeout(timeout);
        observer.disconnect();
        markers.forEach((m) => m.remove());
        map.remove();
      };
    }, () => setFailed(true));

    return () => {
      cancelled = true;
      cleanup();
    };
    // Mapa se pravi jednom po pismu stranice; projekti se ne menjaju dok je stranica otvorena.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [locale]);

  if (failed || mapped.length === 0) {
    return (
      <div className={`st-map st-map-fallback flex flex-col gap-3 overflow-hidden rounded-none p-4 ${className}`}>
        <ul className="m-0 flex min-h-0 flex-1 list-none flex-wrap content-start gap-2 overflow-y-auto p-0">
          {mapped.map((p) => (
            <li key={p.slug}>
              <button
                type="button"
                onClick={() => onSelect(p)}
                className="inline-flex min-h-11 items-center gap-2 rounded-[2px] bg-cream py-1 pr-4 pl-1 text-[14px] font-semibold shadow-[0_2px_8px_rgba(36,22,110,0.12)]"
              >
                <span className={`st-pin st-pin-sm ${p.color}`}>{p.number}</span>
                {p.place}
              </button>
            </li>
          ))}
        </ul>
        <p className="m-0 text-[13px] font-medium text-indigo-700">{t("noMap")}</p>
      </div>
    );
  }

  return <div ref={box} className={`st-map overflow-hidden rounded-none bg-[#eceee6] ${className}`} role="region" aria-label={t("label")} />;
}
