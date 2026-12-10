import { getTranslations } from "next-intl/server";

import { ButtonLink } from "@/src/6-shared/ui/button";

export default async function NotFound() {
  const t = await getTranslations("NotFound");

  return (
    <section className="ui-sec">
      <div className="ui-wrap py-[clamp(24px,6vw,80px)]">
        <p className="ui-num m-0 text-[clamp(96px,16vw,180px)] text-peri">404</p>
        <h1 className="ui-h2 mt-4">{t("title")}</h1>
        <p className="ui-lead mb-10">{t("text")}</p>
        <ButtonLink href="/">{t("home")} →</ButtonLink>
      </div>
    </section>
  );
}
