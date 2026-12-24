"use client";

import { useSyncExternalStore } from "react";

import { isCompetitionOpen } from "../index";

const subscribe = (onChange: () => void) => {
  const id = window.setInterval(onChange, 20_000);
  return () => window.clearInterval(id);
};

/** Prijave se zatvaraju tačno u roku, i na stranici koja je već otvorena. `initial` je stanje sa servera. */
export function useCompetitionOpen(initial: boolean) {
  return useSyncExternalStore(subscribe, () => isCompetitionOpen(), () => initial);
}
