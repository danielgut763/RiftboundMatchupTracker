import type { AppData, CardCounts, Deck, Matchup, Section } from "./types";
import { newId, sanitizeData } from "./validate";

const KEY = "rmt.data.v1";

export const emptyData = (): AppData => ({
  version: 1,
  decks: [],
  matchups: {},
  selectedDeckId: null,
  selectedOppId: null,
});

export function loadData(): AppData {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return sanitizeData(JSON.parse(raw));
  } catch {
    /* ignore corrupt data */
  }
  return emptyData();
}

export function saveData(data: AppData) {
  try {
    localStorage.setItem(KEY, JSON.stringify(data));
  } catch {
    /* storage unavailable or full */
  }
}

export const uid = newId;

export const newDeck = (name: string): Deck => ({
  id: uid(),
  name,
  legendId: null,
  champion: null,
  main: {},
  side: {},
  battlefields: {},
  runes: {},
  updatedAt: Date.now(),
});

export const emptyMatchup = (): Matchup => ({
  notes: "",
  plan: "",
  wins: 0,
  losses: 0,
  hidden: [],
  combatTricks: [],
  sideIn: [],
  sideOut: [],
});

export const matchupKey = (deckId: string, oppId: string) => `${deckId}|${oppId}`;

export const total = (c: CardCounts) => Object.values(c).reduce((a, b) => a + b, 0);

export const copiesByName = (deck: Deck, id: string) =>
  (deck.main[id] ?? 0) + (deck.side[id] ?? 0) + (deck.champion === id ? 1 : 0);

export function withCount(deck: Deck, section: Section, id: string, count: number): Deck {
  const next = { ...deck[section] };
  if (count <= 0) delete next[id];
  else next[id] = count;
  return { ...deck, [section]: next, updatedAt: Date.now() };
}
