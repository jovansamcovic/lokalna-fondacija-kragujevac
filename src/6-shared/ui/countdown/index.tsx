"use client";

import { useTranslations } from "next-intl";
import { useSyncExternalStore } from "react";

const subscribe = (onChange: () => void) => {
  const id = window.setInterval(onChange, 60 * 60 * 1000);
  return () => window.clearInterval(id);
};

type Props = { deadline: string; className?: string };

/** „још 24 дана“ do roka. Na serveru se ne prikazuje broj, da ne zastari u statičnoj stranici. */
export function DaysLeft({ deadline, className = "" }: Props) {
  const t = useTranslations("Common");
  const days = useSyncExternalStore(
    subscribe,
    () => Math.ceil((new Date(deadline).getTime() - Date.now()) / 86_400_000),
    () => null,
  );

  if (days === null) return <span className={className}>&nbsp;</span>;
  return <span className={className}>{days > 0 ? t("daysLeft", { count: days }) : t("closed")}</span>;
}
