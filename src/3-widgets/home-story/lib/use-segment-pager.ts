"use client";

import { useCallback, useEffect, useRef, useState, type RefObject } from "react";

/**
 * Listanje početne po segmentima: točkić, prevlačenje prstom i tastatura uvek
 * dovode ceo sledeći (ili prethodni) segment ispod zaglavlja – nikad pola jednog,
 * pola drugog. Segment viši od ekrana (npr. telefon položen) normalno se skroluje
 * do svog kraja, pa tek onda prelazi na sledeći.
 *
 * Segmenti su elementi sa [data-seg] unutar `root`; poslednja „strana“ je footer.
 */
export function useSegmentPager(root: RefObject<HTMLElement | null>) {
  const [active, setActive] = useState(0);
  const [footerInView, setFooterInView] = useState(false);
  /** Raste pri svakom ulasku u novi segment, da se animacije segmenta ponove. */
  const [visit, setVisit] = useState(0);
  const goRef = useRef<(index: number) => void>(() => {});

  useEffect(() => {
    const container = root.current;
    if (!container) return;

    const html = document.documentElement;
    html.classList.add("story-snap");

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const headerHeight = () =>
      (document.querySelector("header > div") as HTMLElement | null)?.offsetHeight ?? 76;
    const pages = () => {
      const list = Array.from(container.querySelectorAll<HTMLElement>("[data-seg]"));
      const footer = document.querySelector<HTMLElement>("footer");
      return footer ? [...list, footer] : list;
    };

    /** Indeks strane čiji je vrh poslednji prošao ispod zaglavlja. */
    const current = () => {
      const limit = headerHeight() + 4;
      const list = pages();
      // Na samom dnu strane smo u footeru, čak i kad je kraći od ekrana.
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (window.scrollY >= max - 2 && list.length > 1) return list.length - 1;
      let index = 0;
      list.forEach((page, i) => {
        if (page.getBoundingClientRect().top <= limit) index = i;
      });
      return index;
    };

    const fits = (page: HTMLElement) => page.offsetHeight <= window.innerHeight - headerHeight() + 2;

    let locked = false;
    let lastWheel = 0;
    let unlockTimer = 0;
    let anim = 0;

    const unlock = () => {
      window.clearTimeout(unlockTimer);
      // Trackpad još šalje inerciju: otključaj tek kad se točkić smiri.
      const wait = () => {
        if (performance.now() - lastWheel < 180) {
          unlockTimer = window.setTimeout(wait, 60);
        } else {
          locked = false;
        }
      };
      wait();
    };

    /**
     * Sopstvena animacija skrola (requestAnimationFrame + trenutni scrollTo), umesto
     * behavior: "smooth": isto se ponaša u Safariju, Chrome-u i Firefoxu, i zna se tačno kad je gotova.
     */
    const animateTo = (top: number) => {
      cancelAnimationFrame(anim);
      const from = window.scrollY;
      const distance = top - from;
      if (reduce.matches || Math.abs(distance) < 2) {
        window.scrollTo(0, top);
        unlock();
        return;
      }
      const duration = Math.min(850, Math.max(480, Math.abs(distance) * 0.55));
      const start = performance.now();
      const step = (now: number) => {
        const k = Math.min(1, (now - start) / duration);
        const eased = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
        window.scrollTo(0, Math.round(from + distance * eased));
        if (k < 1) {
          anim = requestAnimationFrame(step);
        } else {
          unlock();
        }
      };
      anim = requestAnimationFrame(step);
    };

    /** Skroluj na stranu: poravnaj vrh ispod zaglavlja, ili dno strane ako je viša od ekrana i idemo nagore. */
    const go = (index: number, alignEnd = false) => {
      const list = pages();
      const target = list[Math.max(0, Math.min(index, list.length - 1))];
      if (!target) return;
      const hdr = headerHeight();
      const rect = target.getBoundingClientRect();
      let top = rect.top + window.scrollY - hdr;
      if (alignEnd && !fits(target)) top = rect.bottom + window.scrollY - window.innerHeight;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      top = Math.max(0, Math.min(Math.round(top), max));
      if (Math.abs(top - window.scrollY) < 2) return;

      locked = true;
      window.clearTimeout(unlockTimer);
      animateTo(top);
    };
    goRef.current = (index: number) => go(index);

    /** Kuda vodi pokret u smeru `dir`, ili null ako treba pustiti običan skrol. */
    const decide = (dir: 1 | -1): { index: number; alignEnd: boolean } | null => {
      const list = pages();
      const i = current();
      const page = list[i];
      if (!page) return null;
      const rect = page.getBoundingClientRect();
      const hdr = headerHeight();
      if (dir > 0) {
        if (i >= list.length - 1) return null;
        return rect.bottom <= window.innerHeight + 2 ? { index: i + 1, alignEnd: false } : null;
      }
      if (rect.top >= hdr - 2) return i > 0 ? { index: i - 1, alignEnd: true } : null;
      return null;
    };

    const paused = () => html.classList.contains("story-lock");

    const isFormField = (el: EventTarget | null) =>
      el instanceof HTMLElement &&
      (el.closest("input, textarea, select, [contenteditable='true']") !== null);

    // ——— Točkić i trackpad ———
    let acc = 0;
    let accAt = 0;
    const onWheel = (e: WheelEvent) => {
      if (paused() || e.ctrlKey || Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return;
      const now = performance.now();
      if (locked) {
        lastWheel = now;
        e.preventDefault();
        return;
      }
      const dir = e.deltaY > 0 ? 1 : -1;
      const next = decide(dir);
      if (!next) return;
      e.preventDefault();
      if (now - accAt > 220 || Math.sign(acc) !== dir) acc = 0;
      acc += e.deltaY;
      accAt = now;
      lastWheel = now;
      if (Math.abs(acc) >= 18) {
        acc = 0;
        go(next.index, next.alignEnd);
      }
    };

    // ——— Prevlačenje prstom ———
    let startY = 0;
    let startX = 0;
    let lastY = 0;
    let mode: "idle" | "native" | "undecided" | "page" = "idle";
    let pending: { index: number; alignEnd: boolean } | null = null;

    const onTouchStart = (e: TouchEvent) => {
      if (paused() || e.touches.length > 1 || isFormField(e.target)) {
        mode = "native";
        return;
      }
      startY = lastY = e.touches[0].clientY;
      startX = e.touches[0].clientX;
      mode = "undecided";
      pending = null;
    };

    const onTouchMove = (e: TouchEvent) => {
      if (mode === "native" || mode === "idle") return;
      if (e.touches.length > 1) {
        mode = "native";
        return;
      }
      const y = e.touches[0].clientY;
      const dy = startY - y;
      const dx = startX - e.touches[0].clientX;
      lastY = y;
      if (mode === "undecided") {
        if (Math.abs(dy) < 6 && Math.abs(dx) < 6) return;
        if (Math.abs(dx) > Math.abs(dy)) {
          mode = "native";
          return;
        }
        pending = locked ? null : decide(dy > 0 ? 1 : -1);
        if (!pending && !locked) {
          mode = "native";
          return;
        }
        mode = "page";
      }
      if (e.cancelable) e.preventDefault();
    };

    const onTouchEnd = () => {
      if (mode === "page" && pending && !locked && Math.abs(startY - lastY) > 24) {
        go(pending.index, pending.alignEnd);
      }
      mode = "idle";
      pending = null;
    };

    // ——— Tastatura ———
    const onKey = (e: KeyboardEvent) => {
      if (paused() || e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || isFormField(e.target)) return;
      if (e.target instanceof HTMLElement && e.target.closest(".gm-style, [role='dialog']")) return;
      const down = e.key === "ArrowDown" || e.key === "PageDown" || (e.key === " " && !e.shiftKey);
      const up = e.key === "ArrowUp" || e.key === "PageUp" || (e.key === " " && e.shiftKey);
      if (!down && !up) return;
      if (e.key === " " && e.target instanceof HTMLElement && e.target.closest("button, a, summary")) return;
      const next = decide(down ? 1 : -1);
      if (!next) return;
      e.preventDefault();
      if (!locked) go(next.index, next.alignEnd);
    };

    // ——— Kad skrol stane van naše kontrole (traka za skrol, promena veličine), poravnaj ———
    const settle = () => {
      // Naša animacija sama otključava kad završi; ovde se poravnava samo skrol koji nije naš.
      if (paused() || locked || mode !== "idle") return;
      const list = pages();
      const i = current();
      const page = list[i];
      if (!page || !fits(page)) return;
      const hdr = headerHeight();
      const offset = page.getBoundingClientRect().top - hdr;
      if (Math.abs(offset) <= 2) return;
      const nextPage = list[i + 1];
      const goNext = nextPage && -offset > page.offsetHeight / 2;
      // Footer kraći od ekrana je na dnu strane – tu nema šta da se poravna.
      if (page.tagName === "FOOTER") return;
      go(goNext ? i + 1 : i);
    };
    let settleTimer = 0;
    let lastActive = -1;
    const hasScrollEnd = "onscrollend" in window;
    const onScroll = () => {
      const list = pages();
      const i = current();
      const sections = list.length - 1;
      const next = Math.min(i, sections - 1);
      if (next !== lastActive) {
        lastActive = next;
        setActive(next);
        setVisit((v) => v + 1);
      }
      const footer = list[list.length - 1];
      setFooterInView(footer.tagName === "FOOTER" && footer.getBoundingClientRect().top < window.innerHeight - 40);
      if (!hasScrollEnd) {
        window.clearTimeout(settleTimer);
        settleTimer = window.setTimeout(settle, 160);
      }
    };

    window.addEventListener("wheel", onWheel, { passive: false });
    document.addEventListener("touchstart", onTouchStart, { passive: true });
    document.addEventListener("touchmove", onTouchMove, { passive: false });
    document.addEventListener("touchend", onTouchEnd, { passive: true });
    document.addEventListener("touchcancel", onTouchEnd, { passive: true });
    window.addEventListener("keydown", onKey);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("scrollend", settle);
    window.addEventListener("resize", onScroll);
    onScroll();

    return () => {
      html.classList.remove("story-snap");
      cancelAnimationFrame(anim);
      window.clearTimeout(unlockTimer);
      window.clearTimeout(settleTimer);
      window.removeEventListener("wheel", onWheel);
      document.removeEventListener("touchstart", onTouchStart);
      document.removeEventListener("touchmove", onTouchMove);
      document.removeEventListener("touchend", onTouchEnd);
      document.removeEventListener("touchcancel", onTouchEnd);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("scrollend", settle);
      window.removeEventListener("resize", onScroll);
    };
  }, [root]);

  const goTo = useCallback((index: number) => goRef.current(index), []);
  return { active, visit, footerInView, goTo };
}

/** Postavlja data-on na segment dok je bar pola na ekranu, da se animacije pokrenu (i ponove pri povratku). */
export function useSegmentVisibility(root: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const container = root.current;
    if (!container) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const el = entry.target as HTMLElement;
          if (entry.intersectionRatio >= 0.45) {
            if (!el.hasAttribute("data-on")) {
              el.setAttribute("data-on", "");
              el.dispatchEvent(new CustomEvent("segment:enter"));
            }
          } else if (!entry.isIntersecting) {
            el.removeAttribute("data-on");
          }
        }
      },
      { threshold: [0, 0.45] },
    );
    container.querySelectorAll("[data-seg]").forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [root]);
}

/**
 * Sigurnosna mreža: ako sadržaj segmenta ipak ne stane na ekran (dugačak tekst na ćirilici,
 * uvećan font u pregledaču, neobičan ekran), segment se srazmerno umanji – najviše do 78%.
 * Tako se segment uvek vidi ceo, bez sečenja i bez unutrašnjeg skrola.
 */
export function useFitSegments(root: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const container = root.current;
    if (!container) return;

    const fit = () => {
      container.querySelectorAll<HTMLElement>("[data-seg]").forEach((seg) => {
        const inner = seg.querySelector<HTMLElement>(".story-inner");
        if (!inner) return;
        inner.style.zoom = "";
        const style = getComputedStyle(seg);
        const available =
          parseFloat(style.minHeight) - parseFloat(style.paddingTop) - parseFloat(style.paddingBottom);
        const needed = inner.offsetHeight;
        if (needed > available + 1) {
          inner.style.zoom = String(Math.max(0.78, Math.floor((available / needed) * 1000) / 1000));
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
    window.addEventListener("resize", schedule);
    window.addEventListener("orientationchange", schedule);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", schedule);
      window.removeEventListener("orientationchange", schedule);
    };
  }, [root]);
}
