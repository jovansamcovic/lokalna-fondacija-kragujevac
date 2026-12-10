"use client";

import { useCallback, useEffect, useRef, useState, type RefObject } from "react";

/**
 * Tura kroz stanice bez skrolovanja: jedna stanica je na ekranu, a menja se strelicom,
 * tačkom na liniji, tastaturom, prevlačenjem prsta levo/desno i točkićem (jedan pokret = jedna stanica).
 * Dok je otvorena kartica projekta (html.story-lock), tura se ne pomera.
 */
export function useTour(count: number, stage: RefObject<HTMLElement | null>) {
  const [current, setCurrent] = useState(0);
  /** Raste pri svakom ulasku u stanicu, da se njene animacije ponove. */
  const [visit, setVisit] = useState(0);
  const lockRef = useRef(0);
  const currentRef = useRef(0);

  const go = useCallback(
    (index: number) => {
      const next = ((index % count) + count) % count;
      if (next === currentRef.current) return;
      const now = performance.now();
      if (now < lockRef.current) return;
      lockRef.current = now + 450;
      currentRef.current = next;
      setCurrent(next);
      setVisit((v) => v + 1);
    },
    [count],
  );

  const goNext = useCallback(() => go(currentRef.current === count - 1 ? 0 : currentRef.current + 1), [go, count]);
  const goPrev = useCallback(() => {
    if (currentRef.current > 0) go(currentRef.current - 1);
  }, [go]);

  useEffect(() => {
    const paused = () => document.documentElement.classList.contains("story-lock");
    const isField = (el: EventTarget | null) =>
      el instanceof HTMLElement && el.closest("input, textarea, select, [contenteditable='true']") !== null;
    const inMap = (el: EventTarget | null) => el instanceof Element && el.closest(".gm-style, .st-map, .st-chips") !== null;

    const onKey = (e: KeyboardEvent) => {
      if (paused() || e.altKey || e.ctrlKey || e.metaKey || isField(e.target) || inMap(e.target)) return;
      if (e.key === "ArrowRight" || e.key === "ArrowDown" || e.key === "PageDown") {
        e.preventDefault();
        if (currentRef.current < count - 1) go(currentRef.current + 1);
      } else if (e.key === "ArrowLeft" || e.key === "ArrowUp" || e.key === "PageUp") {
        e.preventDefault();
        goPrev();
      }
    };

    // Točkić / trackpad: stranica se ne skroluje, pa pokret znači „sledeća / prethodna stanica“.
    let acc = 0;
    let lastWheel = 0;
    let waitForQuiet = false;
    const onWheel = (e: WheelEvent) => {
      if (paused() || e.ctrlKey || inMap(e.target)) return;
      e.preventDefault();
      const now = performance.now();
      const quiet = now - lastWheel > 220;
      lastWheel = now;
      // Jedan pokret (i sva inercija trackpada posle njega) = jedna stanica:
      // posle prelaska čeka se da točkić bar na trenutak stane.
      if (waitForQuiet && !quiet) return;
      waitForQuiet = false;
      if (quiet) acc = 0;
      acc += Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
      if (Math.abs(acc) < 30) return;
      const dir = acc > 0 ? 1 : -1;
      acc = 0;
      waitForQuiet = true;
      if (dir > 0 && currentRef.current < count - 1) go(currentRef.current + 1);
      if (dir < 0) goPrev();
    };

    // Prevlačenje prstom levo/desno.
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
      if (Math.abs(dx) < 50 || Math.abs(dx) < Math.abs(dy) * 1.2) return;
      if (dx < 0 && currentRef.current < count - 1) go(currentRef.current + 1);
      if (dx > 0) goPrev();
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
  }, [count, go, goPrev, stage]);

  return { current, visit, go, goNext, goPrev };
}

/**
 * Ako sadržaj stanice ne stane na ekran (dugačak tekst, uvećan font, neobičan ekran),
 * stanica se srazmerno umanji – nikad se ne seče i nikad ne dobija skrol.
 */
export function useFitSteps(stage: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const box = stage.current;
    if (!box) return;
    const fit = () => {
      box.querySelectorAll<HTMLElement>("[data-step]").forEach((step) => {
        const inner = step.querySelector<HTMLElement>(".story-inner");
        if (!inner) return;
        inner.style.zoom = "";
        const style = getComputedStyle(step);
        const available = step.clientHeight - parseFloat(style.paddingTop) - parseFloat(style.paddingBottom);
        const needed = inner.offsetHeight;
        if (needed > available + 1) {
          inner.style.zoom = String(Math.max(0.6, Math.floor((available / needed) * 1000) / 1000));
        }
      });
    };
    let raf = 0;
    const schedule = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(fit);
    };
    fit();
    document.fonts?.ready.then(schedule);
    const observer = new ResizeObserver(schedule);
    observer.observe(box);
    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
    };
  }, [stage]);
}
