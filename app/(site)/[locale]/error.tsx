"use client";

import { useTranslations } from "next-intl";

import { ButtonLink, buttonClass } from "@/src/6-shared/ui/button";

/** Greška na stranici (npr. baza trenutno nedostupna): poruka i ponovni pokušaj umesto prazne strane. */
export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const t = useTranslations("Error");

  return (
    <section className="ui-sec">
      <div className="ui-wrap">
        <h1 className="ui-h1">{t("title")}</h1>
        <p className="ui-lead mb-8">{t("text")}</p>
        <div className="flex flex-wrap gap-3">
          <button type="button" onClick={reset} className={buttonClass()}>
            {t("retry")}
          </button>
          <ButtonLink href="/" variant="outline">
            {t("home")}
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}
