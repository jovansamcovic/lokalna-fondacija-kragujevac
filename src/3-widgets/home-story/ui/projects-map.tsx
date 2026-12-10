"use client";

import {
  APIProvider,
  APILoadingStatus,
  AdvancedMarker,
  Map,
  useApiLoadingStatus,
  useMap,
} from "@vis.gl/react-google-maps";
import { useLocale, useTranslations } from "next-intl";
import { useEffect } from "react";

import type { StoryProject } from "../model/types";

const API_KEY = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY ?? "";
/** Map ID iz Google Cloud konzole (potreban za AdvancedMarker). DEMO_MAP_ID radi za razvoj. */
const MAP_ID = process.env.NEXT_PUBLIC_GOOGLE_MAP_ID || "DEMO_MAP_ID";
const KRAGUJEVAC = { lat: 44.0101, lng: 20.9172 };

type Props = {
  projects: StoryProject[];
  onSelect: (project: StoryProject) => void;
  className?: string;
};

/** Google mapa sa podržanim projektima. Bez ključa (ili ako se mapa ne učita) prikazuje spisak mesta. */
export function ProjectsMap({ projects, onSelect, className = "" }: Props) {
  const t = useTranslations("Story.map");
  const locale = useLocale();
  const mapped = projects.filter((p) => p.position);

  if (!API_KEY) {
    return <MapFallback projects={mapped} onSelect={onSelect} note={t("noKey")} className={className} />;
  }

  return (
    <APIProvider apiKey={API_KEY} language={locale === "sr-Latn" ? "sr-Latn" : "sr"} region="RS">
      <MapInner projects={mapped} onSelect={onSelect} className={className} label={t("label")} note={t("noKey")} />
    </APIProvider>
  );
}

function MapInner({
  projects,
  onSelect,
  className,
  label,
  note,
}: {
  projects: StoryProject[];
  onSelect: (p: StoryProject) => void;
  className: string;
  label: string;
  note: string;
}) {
  const status = useApiLoadingStatus();
  if (status === APILoadingStatus.FAILED || status === APILoadingStatus.AUTH_FAILURE) {
    return <MapFallback projects={projects} onSelect={onSelect} note={note} className={className} />;
  }

  return (
    <div className={`st-map relative overflow-hidden rounded-[24px] bg-fog ${className}`} aria-label={label} role="region">
      <Map
        mapId={MAP_ID}
        defaultCenter={KRAGUJEVAC}
        defaultZoom={12}
        // Jedan prst skroluje priču, dva prsta pomeraju mapu.
        gestureHandling="cooperative"
        disableDefaultUI
        zoomControl
        clickableIcons={false}
        style={{ width: "100%", height: "100%" }}
      >
        <FitToProjects projects={projects} />
        {projects.map((p) => (
          <AdvancedMarker key={p.slug} position={p.position!} title={`${p.title} · ${p.place}`} onClick={() => onSelect(p)}>
            <span className={`st-pin ${p.color}`}>{p.number}</span>
          </AdvancedMarker>
        ))}
      </Map>
    </div>
  );
}

/** Uklopi sve projekte u kadar, i ponovo kad se promeni veličina mape. */
function FitToProjects({ projects }: { projects: StoryProject[] }) {
  const map = useMap();
  useEffect(() => {
    if (!map || projects.length === 0) return;
    const fit = () => {
      const bounds = new google.maps.LatLngBounds();
      projects.forEach((p) => bounds.extend(p.position!));
      map.fitBounds(bounds, { top: 48, right: 36, bottom: 28, left: 36 });
    };
    fit();
    const div = map.getDiv();
    let last = div.clientWidth;
    const observer = new ResizeObserver(() => {
      if (Math.abs(div.clientWidth - last) > 40) {
        last = div.clientWidth;
        fit();
      }
    });
    observer.observe(div);
    return () => observer.disconnect();
  }, [map, projects]);
  return null;
}

function MapFallback({
  projects,
  onSelect,
  note,
  className,
}: {
  projects: StoryProject[];
  onSelect: (p: StoryProject) => void;
  note: string;
  className: string;
}) {
  return (
    <div className={`st-map st-map-fallback flex flex-col gap-3 rounded-[24px] p-4 ${className}`}>
      <ul className="m-0 flex min-h-0 flex-1 list-none flex-wrap content-start gap-2 overflow-y-auto p-0">
        {projects.map((p) => (
          <li key={p.slug}>
            <button
              type="button"
              onClick={() => onSelect(p)}
              className="inline-flex min-h-11 items-center gap-2 rounded-full bg-cream py-1 pr-4 pl-1 text-[14px] font-semibold shadow-[0_2px_8px_rgba(36,22,110,0.12)]"
            >
              <span className={`st-pin st-pin-sm ${p.color}`}>{p.number}</span>
              {p.place}
            </button>
          </li>
        ))}
      </ul>
      <p className="m-0 text-[13px] font-medium text-indigo-700">{note}</p>
    </div>
  );
}
