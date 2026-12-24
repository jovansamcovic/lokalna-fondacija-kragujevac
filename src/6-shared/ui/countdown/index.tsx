"use client";

import { useTranslations } from "next-intl";
import { useSyncExternalStore } from "react";

const HOUR = 3_600_000;

const subscribe = (onChange: () => void) => {
  const id = window.setInterval(onChange, 60_000);
  return () => window.clearInterval(id);
};

type Props = { deadline: string; className?: string };

/** „још 24 дана“, a poslednja dva dana „још 7 сати“. Na serveru se ne prikazuje broj, da ne zastari u statičnoj stranici. */
export function DaysLeft({ deadline, className = "" }: Props) {
  const t = useTranslations("Common");
  const hours = useSyncExternalStore(
    subscribe,
    () => Math.ceil((new Date(deadline).getTime() - Date.now()) / HOUR),
    () => null,
  );

  if (hours === null) return <span className={className}>&nbsp;</span>;
  const label = hours <= 0 ? t("closed") : hours <= 48 ? t("hoursLeft", { count: hours }) : t("daysLeft", { count: Math.ceil(hours / 24) });
  return <span className={className}>{label}</span>;
}
