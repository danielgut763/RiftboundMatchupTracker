import type { AppData, Matchup } from "./types";

export const hasInfo = (m: Matchup | undefined): m is Matchup =>
  !!m && (m.notes.trim() !== "" || m.plan.trim() !== "" || m.wins + m.losses > 0 || m.hidden.length > 0);

export function matchupsWithInfo(data: AppData, deckId: string): [string, Matchup][] {
  return Object.entries(data.matchups)
    .filter(([k, v]) => k.startsWith(deckId + "|") && hasInfo(v))
    .map(([k, v]) => [k.split("|")[1], v] as [string, Matchup]);
}
