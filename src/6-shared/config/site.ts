/** Autor sajta, za „Made with ♥ by …“ u footeru. */
export const AUTHOR = "Jovan Samčović";

/** Viber autora sajta (link „Сајт израдио“ u footeru). */
export const AUTHOR_VIBER = "+381691104996";

export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://lfkg.rs";

export const ORG = {
  name: "Локална фондација Крагујевац",
  nameLatin: "Lokalna fondacija Kragujevac",
  short: "ЛФКГ",
  email: "office@lfkg.rs",
  city: "Крагујевац",
  postalCode: "34000",
  instagram: "https://www.instagram.com/lokalna.fondacija.kragujevac/",
  facebook: "https://www.facebook.com/profile.php?id=61557642896282",
  linkedin: "https://www.linkedin.com/in/lokalna-fondacija-kragujevac/",
  foundedYear: 2024,
} as const;

/**
 * Podaci za uplatu. Isti su kao u NBS IPS QR kodu sa starog sajta (lfkg.rs/donors).
 * QR kod se pravi u pregledaču za iznos koji donator izabere.
 */
const ACCOUNT = "340000100036683870";

export const PAYMENT = {
  account: ACCOUNT,
  /** Za prikaz i kopiranje: banka (3) – broj partije (13) – kontrolni broj (2). Izvodi se iz ACCOUNT, da se nikad ne raziđu. */
  accountDisplay: `${ACCOUNT.slice(0, 3)}-${ACCOUNT.slice(3, 16)}-${ACCOUNT.slice(16)}`,
  recipient: "Lokalna fondacija KG",
  purpose: "Donacija",
  paymentCode: "287",
} as const;

/** NBS IPS QR sadržaj (standard „PR“ – nalog za prenos). */
export function ipsPayload(amountRsd: number): string {
  const amount = `${Math.max(1, Math.round(amountRsd))},00`;
  return [
    "K:PR",
    "V:01",
    "C:1",
    `R:${PAYMENT.account}`,
    `N:${PAYMENT.recipient}`,
    `I:RSD${amount}`,
    `SF:${PAYMENT.paymentCode}`,
    `S:${PAYMENT.purpose}`,
  ].join("|");
}
