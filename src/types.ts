export type Timing = "hidden" | "action" | "reaction";

export interface Card {
  oracleId: string;
  name: string;
  type: string;
  supertype: string | null;
  domains: string[];
  energy: number | null;
  might: number | null;
  power: number | null;
  text: string;
  tags: string[];
  rarity: string;
  set: string;
  img: string;
  imgFallback: string;
  isHiddenCard: boolean;
  timing: Timing[];
  copyLimit: number;
  codes: string[];
}

export type Section = "main" | "side" | "battlefields" | "runes";

export type CardCounts = Record<string, number>;

export interface Deck {
  id: string;
  name: string;
  legendId: string | null;
  champion: string | null;
  main: CardCounts;
  side: CardCounts;
  battlefields: CardCounts;
  runes: CardCounts;
  updatedAt: number;
}

export interface HiddenEntry {
  cardId: string;
  note: string;
}

export interface SideEntry {
  cardId: string;
  qty: number;
  note: string;
}

export interface Matchup {
  notes: string;
  plan: string;
  wins: number;
  losses: number;
  hidden: HiddenEntry[];
  combatTricks: HiddenEntry[];
  sideIn: SideEntry[];
  sideOut: SideEntry[];
}

export interface AppData {
  version: 1;
  decks: Deck[];
  matchups: Record<string, Matchup>;
  selectedDeckId: string | null;
  selectedOppId: string | null;
}

export const SECTION_LIMITS: Record<Section, number> = {
  main: 39,
  side: 10,
  battlefields: 3,
  runes: 12,
};

export const SECTION_KEYS = {
  main: "section.main",
  side: "section.side",
  battlefields: "section.battlefields",
  runes: "section.runes",
} as const;
