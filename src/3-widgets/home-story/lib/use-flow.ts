"use client";

import { useCallback, useEffect, useRef, useState, type RefObject } from "react";

/**
 * Tok naslovne bez skrolovanja: na ekranu je uvek ceo jedan korak.
 * Menja se tačkama na dnu, dugmetom u koraku, točkićem (jedan pokret = jedan korak),
 * tastaturom i prevlačenjem prsta gore/dole ili levo/desno.
 * Dok je otvorena kartica projekta (html.story-lock), tok miruje.
 */
export function useFlow(count: number, stage: RefObject<HTMLElement | null>) {
  const [current, setCurrent] = useState(0);
  /** Raste pri svakom ulasku u korak, da se njegove animacije (brojači) ponove. */
  const [visit, setVisit] = useState(0);
  const currentRef = useRef(0);
  const lockRef = useRef(0);

  const go = useCallback(
    (index: number) => {
      if (index < 0 || index >= count || index === currentRef.current) return;
      const now = performance.now();
      if (now < lockRef.current) return;
      lockRef.current = now + 500;
      currentRef.current = index;
      setCurrent(index);
      setVisit((v) => v + 1);
    },
    [count],
  );

  useEffect(() => {
    const paused = () => document.documentElement.classList.contains("story-lock");
    const isField = (el: EventTarget | null) =>
      el instanceof HTMLElement && el.closest("input, textarea, select, [contenteditable='true']") !== null;
    const inMap = (el: EventTarget | null) => el instanceof Element && el.closest(".gm-style, .st-map") !== null;
    const step = (dir: 1 | -1) => go(currentRef.current + dir);

    const onKey = (e: KeyboardEvent) => {
      if (paused() || e.altKey || e.ctrlKey || e.metaKey || isField(e.target)) return;
      if (e.target instanceof Element && e.target.closest(".gm-style")) return;
      const isButton = e.target instanceof Element && e.target.closest("button, a");
      if (e.key === "ArrowDown" || e.key === "ArrowRight" || e.key === "PageDown" || (e.key === " " && !isButton)) {
        e.preventDefault();
        step(1);
      } else if (e.key === "ArrowUp" || e.key === "ArrowLeft" || e.key === "PageUp") {
        e.preventDefault();
        step(-1);
      }
    };

    let acc = 0;
    let lastWheel = 0;
    let waitForQuiet = false;
    const onWheel = (e: WheelEvent) => {
      if (paused() || e.ctrlKey || inMap(e.target)) return;
      e.preventDefault();
      const now = performance.now();
      const quiet = now - lastWheel > 220;
      lastWheel = now;
      // Jedan pokret (i sva inercija trackpada posle njega) = jedan korak.
      if (waitForQuiet && !quiet) return;
      waitForQuiet = false;
      if (quiet) acc = 0;
      acc += Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
      if (Math.abs(acc) < 30) return;
      waitForQuiet = true;
      step(acc > 0 ? 1 : -1);
      acc = 0;
    };

    let sx: number | null = null;
    let sy = 0;
    const onStart = (e: TouchEvent) => {
      sx = paused() || e.touches.length > 1 || isField(e.target) || inMap(e.target) ? null : e.touches[0].clientX;
      sy = e.touches[0]?.clientY ?? 0;
    };
    const onEnd = (e: TouchEvent) => {
      if (sx === null) return;
      const dx = e.changedTouches[0].clientX - sx;
      const dy = e.changedTouches[0].clientY - sy;
      sx = null;
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 45) return;
      const v = Math.abs(dy) > Math.abs(dx) ? dy : dx;
      step(v < 0 ? 1 : -1);
    };

    const el = stage.current;
    window.addEventListener("keydown", onKey);
    window.addEventListener("wheel", onWheel, { passive: false });
    el?.addEventListener("touchstart", onStart, { passive: true });
    el?.addEventListener("touchend", onEnd, { passive: true });
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("wheel", onWheel);
      el?.removeEventListener("touchstart", onStart);
      el?.removeEventListener("touchend", onEnd);
    };
  }, [go, stage]);

  return { current, visit, go };
}

/**
 * Ako sadržaj koraka ne stane (dugačak tekst, uvećan font, nizak ekran),
 * korak se srazmerno umanji – nikad se ne seče i nikad ne dobija skrol.
 */
export function useFitSteps(stage: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const box = stage.current;
    if (!box) return;
    const inners = Array.from(box.querySelectorAll<HTMLElement>("[data-step] .fl-inner"));
    const fit = () => {
      inners.forEach((inner) => {
        const step = inner.closest<HTMLElement>("[data-step]");
        if (!step) return;
        inner.style.zoom = "";
        const style = getComputedStyle(step);
        const available = step.clientHeight - parseFloat(style.paddingTop) - parseFloat(style.paddingBottom);
        // Pun sadržaj (scrollHeight hvata i ono što viri iz kutije), uz 4px rezerve za zaokruživanje u Safariju.
        const needed = Math.max(inner.offsetHeight, inner.scrollHeight) + 4;
        if (needed > available) {
          inner.style.zoom = String(Math.max(0.5, Math.floor((available / needed) * 1000) / 1000));
        }
      });
    };
    let raf = 0;
    const schedule = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(fit);
    };
    fit();
    // Fontovi se u Safariju često učitaju tek posle prvog merenja, pa se meri ponovo
    // kad god se promeni veličina pozornice, nekog koraka, prozora ili vidljivog dela ekrana.
    document.fonts?.ready.then(schedule);
    document.fonts?.addEventListener?.("loadingdone", schedule);
    window.addEventListener("load", schedule);
    window.addEventListener("resize", schedule);
    window.visualViewport?.addEventListener("resize", schedule);
    const timers = [300, 1000, 2500].map((ms) => window.setTimeout(schedule, ms));
    const observer = new ResizeObserver(schedule);
    observer.observe(box);
    inners.forEach((inner) => observer.observe(inner));
    return () => {
      cancelAnimationFrame(raf);
      timers.forEach((id) => window.clearTimeout(id));
      document.fonts?.removeEventListener?.("loadingdone", schedule);
      window.removeEventListener("load", schedule);
      window.removeEventListener("resize", schedule);
      window.visualViewport?.removeEventListener("resize", schedule);
      observer.disconnect();
    };
  }, [stage]);
}
