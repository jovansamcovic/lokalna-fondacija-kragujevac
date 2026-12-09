import { getTranslations } from "next-intl/server";

import { ButtonLink } from "@/src/6-shared/ui/button";
import { Flower } from "@/src/6-shared/ui/decor";

export default async function NotFound() {
  const t = await getTranslations("NotFound");

  return (
    <section className="relative mx-auto max-w-[1320px] px-5 py-32 sm:px-10">
      <Flower className="absolute top-10 right-[10%] w-24 text-peri" />
      <p className="cond m-0 text-[140px] text-peri-ink">404</p>
      <h1 className="m-0 font-alt text-[clamp(36px,4.6vw,60px)] font-extrabold">{t("title")}</h1>
      <p className="mt-4 mb-10 text-[19px]">{t("text")}</p>
      <ButtonLink href="/">{t("home")} →</ButtonLink>
    </section>
  );
}
