"use client";

import { useEffect, useState, type RefObject } from "react";

/**
 * Pokreće animacije sekcije kad uđe u ekran (atribut data-on na elementima sa [data-reveal]).
 * Obično skrolovanje – ništa se ne preuzima. Vraća broj sekcija koje su do sada ušle, po indeksu.
 */
export function useReveal(root: RefObject<HTMLElement | null>) {
  const [seen, setSeen] = useState<Record<string, number>>({});

  useEffect(() => {
    const container = root.current;
    if (!container) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const el = entry.target as HTMLElement;
          if (entry.isIntersecting && !el.hasAttribute("data-on")) {
            el.setAttribute("data-on", "");
            const key = el.dataset.reveal ?? "";
            setSeen((prev) => ({ ...prev, [key]: (prev[key] ?? 0) + 1 }));
          }
        }
      },
      { threshold: 0.3 },
    );
    container.querySelectorAll("[data-reveal]").forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [root]);

  return seen;
}
