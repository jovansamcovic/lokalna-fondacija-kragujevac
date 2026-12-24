import { getTranslations } from "next-intl/server";

import { ApplicationForm } from "@/src/3-widgets/application-form";
import { CompetitionSwitch } from "@/src/4-features/competition-switch";
import { isCompetitionOpen } from "@/src/5-entities/competition";
import { ORG } from "@/src/6-shared/config";
import { buttonClass, ButtonLink } from "@/src/6-shared/ui/button";

/** Prijava na konkurs preko sajta. Posle roka, umesto forme: obaveštenje i put dalje. */
export async function PrijavaPage() {
  const t = await getTranslations("Konkurs");

  return (
    <CompetitionSwitch
      initial={isCompetitionOpen()}
      open={<ApplicationForm />}
      closed={
        <section className="ui-sec">
          <div className="ui-wrap">
            <p className="ui-kicker">{t("kicker")}</p>
            <h1 className="ui-h1 max-w-[18em]">{t("closed.title")}</h1>
            <p className="ui-lead mb-8">{t("closed.lead")}</p>
            <div className="flex flex-wrap gap-3">
              <ButtonLink href="/projekti">{t("closed.projects")} →</ButtonLink>
              <a href={ORG.instagram} target="_blank" rel="noopener" className={buttonClass("outline")}>
                {t("closed.follow")} ↗
              </a>
            </div>
          </div>
        </section>
      }
    />
  );
}
