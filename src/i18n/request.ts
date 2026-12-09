import { getRequestConfig } from "next-intl/server";

import messages from "@/messages/sr.json";
import { translitDeep } from "@/src/6-shared/lib/translit";

import { routing, type Locale } from "./routing";

const isSupportedLocale = (locale: string | undefined): locale is Locale =>
  routing.locales.some((supported) => supported === locale);

export default getRequestConfig(async ({ requestLocale }) => {
  const requested = await requestLocale;
  const locale = isSupportedLocale(requested) ? requested : routing.defaultLocale;

  return {
    locale,
    messages: locale === "sr-Latn" ? translitDeep(messages) : messages,
  };
});
