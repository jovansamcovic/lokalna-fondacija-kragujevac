import Image from "next/image";
import { getLocale, getTranslations } from "next-intl/server";

import { Link } from "@/src/i18n/navigation";
import { FRIENDS } from "@/src/5-entities/friend";
import { ORG } from "@/src/6-shared/config";
import { inScript } from "@/src/6-shared/lib/translit";
import { AuthorCredit } from "@/src/6-shared/ui/author-credit";

export async function Footer() {
  const t = await getTranslations("Footer");
  const nav = await getTranslations("Header");
  const locale = await getLocale();
  const friends = inScript(locale, FRIENDS);
  const year = new Date().getFullYear();

  return (
    <footer className="bg-peri text-indigo">
      <div className="ui-wrap pt-[clamp(56px,8vw,96px)] pb-10">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-[1.1fr_0.9fr] lg:gap-20">
          {/* Kontakt */}
          <div>
            <p className="m-0 font-hand text-[clamp(24px,2.2vw,30px)] text-cream">{t("kicker")}</p>
            <a
              href={`mailto:${ORG.email}`}
              className="mt-2 inline-block font-alt text-[clamp(26px,3.2vw,42px)] leading-[1.05] font-extrabold tracking-[-0.025em] break-all text-indigo no-underline hover:text-cream sm:break-normal"
            >
              {ORG.email}
            </a>
            <div className="mt-10 grid grid-cols-2 gap-8 sm:max-w-[420px]">
              <nav aria-label={t("nav")}>
                <h2 className="ui-kicker !text-indigo">{t("nav")}</h2>
                <ul className="m-0 flex list-none flex-col gap-2 p-0 text-[15px] font-semibold">
                  <li><Link href="/konkurs">{nav("nav.konkurs")}</Link></li>
                  <li><Link href="/projekti">{nav("nav.projekti")}</Link></li>
                  <li><Link href="/mapa">{nav("nav.mapa")}</Link></li>
                  <li><Link href="/o-nama">{nav("nav.oNama")}</Link></li>
                  <li><Link href="/podrzi">{nav("cta")}</Link></li>
                </ul>
              </nav>
              <div>
                <h2 className="ui-kicker !text-indigo">{t("follow")}</h2>
                <ul className="m-0 flex list-none flex-col gap-2 p-0 text-[15px] font-semibold">
                  <li><a href={ORG.instagram} target="_blank" rel="noopener">Instagram</a></li>
                  <li><a href={ORG.facebook} target="_blank" rel="noopener">Facebook</a></li>
                  <li><a href={ORG.linkedin} target="_blank" rel="noopener">LinkedIn</a></li>
                </ul>
              </div>
            </div>
          </div>

          {/* Prijatelji fondacije */}
          <section aria-labelledby="prijatelji">
            <h2 id="prijatelji" className="ui-kicker !text-indigo">
              {t("friends")}
            </h2>
            <ul className="m-0 grid list-none grid-cols-1 gap-x-6 p-0 sm:grid-cols-2">
              {friends.map((friend) => {
                const inner = (
                  <>
                    <span className="block font-alt text-[15px] leading-tight font-bold">{friend.name}</span>
                    <span className="mt-0.5 block text-[13px] leading-snug font-medium text-indigo">{friend.role}</span>
                  </>
                );
                return (
                  <li key={friend.name} className="border-b border-indigo/15 py-3">
                    {friend.href ? (
                      <a href={friend.href} target="_blank" rel="noopener" className="block no-underline hover:text-cream">
                        {inner}
                      </a>
                    ) : (
                      inner
                    )}
                  </li>
                );
              })}
            </ul>
          </section>
        </div>

        <div className="mt-14 flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-indigo/20 pt-6 text-[13px] font-medium">
          <Image src="/brand/lfkg-znak.png" alt="" width={32} height={32} className="h-8 w-8" />
          <span>{t("copyright", { year })}</span>
          <span>{t("illustration")}</span>
        </div>
      </div>

      {/* Potpis autora: skroz na dnu, odvojen od ostatka footera */}
      <div className="border-t border-indigo/20 bg-peri-ink/25">
        <p className="ui-wrap my-0 py-4 text-center text-[13px] font-semibold">
          <AuthorCredit label={t("madeBy")} name={t("author")} linkLabel={t("authorLink")} />
        </p>
      </div>
    </footer>
  );
}
