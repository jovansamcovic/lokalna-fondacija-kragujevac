import Image from "next/image";
import { getLocale, getTranslations } from "next-intl/server";

import { Link } from "@/src/i18n/navigation";
import { FRIENDS } from "@/src/5-entities/friend";
import { ORG } from "@/src/6-shared/config";
import { inScript } from "@/src/6-shared/lib/translit";
import { Flower } from "@/src/6-shared/ui/decor";
import { MadeWithLove } from "@/src/6-shared/ui/made-with-love";

export async function Footer() {
  const t = await getTranslations("Footer");
  const nav = await getTranslations("Header");
  const locale = await getLocale();
  const friends = inScript(locale, FRIENDS);
  const year = new Date().getFullYear();

  return (
    <footer className="relative overflow-hidden bg-peri text-indigo">
      <Flower className="pointer-events-none absolute -top-6 right-[6%] w-24 text-sun sm:w-32" />
      <div className="relative mx-auto max-w-[1320px] px-5 pt-16 pb-10 sm:px-10 sm:pt-24">
        {/* Prijatelji fondacije: prvo što se vidi u footeru, sa ulogom svakog. */}
        <section aria-labelledby="prijatelji" className="mb-16 sm:mb-20">
          <h2 id="prijatelji" className="cond m-0 mb-6 text-[clamp(40px,6vw,72px)] text-cream">
            {t("friends")}
          </h2>
          <ul className="m-0 grid list-none grid-cols-2 gap-3 p-0 sm:grid-cols-3 lg:grid-cols-4">
            {friends.map((friend, index) => {
              const inner = (
                <>
                  <span className="block font-alt text-[clamp(17px,2vw,22px)] leading-tight font-extrabold">{friend.name}</span>
                  <span className="mt-1.5 block text-[13px] leading-snug font-medium text-indigo-700">{friend.role}</span>
                </>
              );
              const box = [
                "block h-full rounded-[20px] p-4 no-underline sm:p-5",
                index === 0 ? "bg-sun" : "bg-cream",
              ].join(" ");
              return (
                <li key={friend.name}>
                  {friend.href ? (
                    <a href={friend.href} target="_blank" rel="noopener" className={`${box} transition-transform hover:-translate-y-0.5`}>
                      {inner}
                    </a>
                  ) : (
                    <div className={box}>{inner}</div>
                  )}
                </li>
              );
            })}
          </ul>
        </section>

        <p className="m-0 font-hand text-[clamp(28px,3vw,40px)] text-cream">{t("kicker")}</p>
        <a
          href={`mailto:${ORG.email}`}
          className="mt-2 inline-block font-alt text-[clamp(40px,8vw,120px)] leading-[0.95] font-extrabold tracking-[-0.03em] text-indigo no-underline hover:text-cream"
        >
          {ORG.email}
        </a>

        <div className="mt-16 grid grid-cols-1 gap-12 border-t-2 border-indigo pt-12 sm:grid-cols-2 lg:grid-cols-4">
          <nav aria-label={t("nav")}>
            <h2 className="cond m-0 mb-6 text-[28px] text-cream">{t("nav")}</h2>
            <ul className="m-0 flex list-none flex-col gap-2 p-0 font-semibold">
              <li><Link href="/konkurs">{nav("nav.konkurs")}</Link></li>
              <li><Link href="/projekti">{nav("nav.projekti")}</Link></li>
              <li><Link href="/o-nama">{nav("nav.oNama")}</Link></li>
              <li><Link href="/podrzi">{nav("cta")}</Link></li>
            </ul>
          </nav>

          <div>
            <h2 className="cond m-0 mb-6 text-[28px] text-cream">{t("follow")}</h2>
            <ul className="m-0 flex list-none flex-col gap-2 p-0 font-semibold">
              <li><a href={ORG.instagram} target="_blank" rel="noopener">Instagram</a></li>
              <li><a href={ORG.facebook} target="_blank" rel="noopener">Facebook</a></li>
              <li><a href={ORG.linkedin} target="_blank" rel="noopener">LinkedIn</a></li>
            </ul>
          </div>
        </div>

        <div className="mt-14 flex flex-wrap items-center gap-x-8 gap-y-4 text-[14px] font-medium">
          <Image src="/brand/lfkg-znak.png" alt="" width={40} height={40} className="h-10 w-10" />
          <span>{t("copyright", { year })}</span>
          <span>{t("illustration")}</span>
        </div>
      </div>

      {/* Potpis autora: skroz na dnu, odvojen od ostatka footera */}
      <div className="relative border-t border-indigo/20 bg-peri-ink/25">
        <p className="mx-auto m-0 max-w-[1320px] px-5 py-4 text-center text-[13px] font-semibold sm:px-10">
          <MadeWithLove heartClassName="text-[#c2324a]" />
        </p>
      </div>
    </footer>
  );
}
