"use client";

import type { ReactNode } from "react";

import { useCompetitionOpen } from "@/src/5-entities/competition/lib/use-competition-open";

type Props = { initial: boolean; open: ReactNode; closed: ReactNode };

/** Prikazuje `open` dok prijave traju, a `closed` od trenutka kad rok istekne. */
export function CompetitionSwitch({ initial, open, closed }: Props) {
  return useCompetitionOpen(initial) ? open : closed;
}
