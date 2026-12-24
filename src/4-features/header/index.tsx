"use client";

import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useState } from "react";

import { Link, usePathname } from "@/src/i18n/navigation";
import { buttonClass } from "@/src/6-shared/ui/button";

const NAV = [
  { key: "konkurs", href: "/konkurs" },
  { key: "projekti", href: "/projekti" },
  { key: "mapa", href: "/mapa" },
  { key: "oNama", href: "/o-nama" },
] as const;

export function Header() {
  const t = useTranslations("Header");
  const locale = useLocale();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  // Projekti i mapa idu od ivice do ivice, pa i header prati njihovu širinu.
  const wide = isActive("/projekti") || isActive("/mapa");

  // Dok je mobilni meni otvoren: stranica ispod se ne skroluje, Escape ga zatvara.
  useEffect(() => {
    if (!open) return;
    const root = document.documentElement;
    const previous = root.style.overflow;
    root.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      root.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  // Stranica projekta nema header: naslovna fotografija ide od ivice do ivice.
  if (/^\/projekti\/[^/]+\/?$/.test(pathname)) return null;

  return (
    <>
      <a
        href="#sadrzaj"
        className="sr-only z-[60] rounded-[2px] bg-indigo px-5 py-3 text-cream focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        {t("skip")}
      </a>
      <header className="sticky top-0 z-50 bg-cream/92 backdrop-blur-md">
        <div className={`ui-bar flex h-[76px] items-center justify-between gap-4 ${wide ? "ui-bar-wide" : ""}`}>
          <Link href="/" aria-label={t("homeLabel")} className="flex items-center gap-3 no-underline">
            <Image src="/brand/lfkg-znak.png" alt="" width={48} height={48} priority className="h-10 w-10 sm:h-12 sm:w-12" />
            <span className="font-alt text-[12px] leading-[1.1] font-bold text-[#1f2128] sm:text-[14px] sm:leading-[1.05] sm:font-extrabold">
              {locale === "sr-Latn" ? "Lokalna fondacija" : "Локална фондација"}
              <br />
              <span className="text-[16px] sm:text-[20px]">{locale === "sr-Latn" ? "Kragujevac" : "Крагујевац"}</span>
            </span>
          </Link>

          <nav aria-label={t("navLabel")} className="hidden items-center gap-8 text-[15px] font-semibold lg:flex">
            {NAV.map((item) => (
              <Link
                key={item.key}
                href={item.href}
                aria-current={isActive(item.href) ? "page" : undefined}
                className={[
                  "py-1 no-underline",
                  isActive(item.href) ? "border-b-[3px] border-orange" : "hover:text-peri-ink",
                ].join(" ")}
              >
                {t(`nav.${item.key}`)}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2 sm:gap-3">
            <nav aria-label={t("scriptLabel")} className="flex rounded-[2px] bg-fog p-1 text-[13px] font-bold">
              {(["sr-Cyrl", "sr-Latn"] as const).map((code) => (
                <Link
                  key={code}
                  href={pathname}
                  locale={code}
                  hrefLang={code}
                  aria-current={code === locale ? "true" : undefined}
                  className={[
                    "grid min-h-9 min-w-11 place-items-center rounded-[2px] px-2 no-underline",
                    code === locale ? "bg-indigo text-cream" : "text-indigo hover:text-peri-ink",
                  ].join(" ")}
                >
                  {code === "sr-Cyrl" ? t("cyr") : t("lat")}
                </Link>
              ))}
            </nav>
            <Link href="/podrzi" className={buttonClass("orange", "!min-h-11 !px-5 max-sm:hidden")}>
              {t("cta")}
            </Link>
            <button
              type="button"
              aria-expanded={open}
              aria-controls="mobilni-meni"
              onClick={() => setOpen((value) => !value)}
              className="grid h-12 w-12 place-items-center rounded-[2px] bg-indigo text-cream lg:hidden"
            >
              <span className="sr-only">{open ? t("close") : t("menu")}</span>
              <svg aria-hidden="true" viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2.2">
                {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
              </svg>
            </button>
          </div>
        </div>

        {open && (
          <nav
            id="mobilni-meni"
            aria-label={t("navLabel")}
            className="absolute inset-x-0 top-full h-[calc(100dvh-76px)] overflow-y-auto overscroll-contain bg-cream px-5 pt-8 pb-10 lg:hidden"
          >
            <ul className="m-0 flex list-none flex-col gap-6 p-0">
              {NAV.map((item) => (
                <li key={item.key}>
                  <Link
                    href={item.href}
                    onClick={() => setOpen(false)}
                    aria-current={isActive(item.href) ? "page" : undefined}
                    className="group flex flex-col gap-1 no-underline"
                  >
                    <span
                      className={[
                        "text-[24px] leading-tight font-semibold tracking-[-0.01em]",
                        isActive(item.href) ? "text-indigo underline decoration-orange decoration-2 underline-offset-[6px]" : "text-indigo group-hover:text-peri-ink",
                      ].join(" ")}
                    >
                      {t(`nav.${item.key}`)}
                    </span>
                    <span className="text-[13px] font-medium text-[#5f5b75]">{t(`navHint.${item.key}`)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        )}
      </header>
    </>
  );
}
