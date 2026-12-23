import type { AppData, CardCounts, Deck, HiddenEntry, Matchup, SideEntry } from "./types";

export const LIMITS = {
  decks: 50,
  matchups: 3000,
  name: 80,
  notes: 10000,
  plan: 5000,
  hiddenNote: 300,
  hidden: 100,
  sideNote: 300,
  sideEntries: 100,
  perCard: 99,
  cardsPerSection: 150,
  score: 9999,
  importBytes: 2_000_000,
};

const CARD_ID = /^[A-Za-z0-9_-]{1,64}$/;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const FORBIDDEN_KEYS = new Set(["__proto__", "constructor", "prototype"]);
// eslint-disable-next-line no-control-regex
const CONTROL = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;

export const newId = () => crypto.randomUUID();
export const isUuid = (v: unknown): v is string => typeof v === "string" && UUID.test(v);
export const isCardId = (v: unknown): v is string => typeof v === "string" && CARD_ID.test(v) && !FORBIDDEN_KEYS.has(v);

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);

export function cleanText(v: unknown, max: number): string {
  return typeof v === "string" ? v.replace(CONTROL, "").slice(0, max) : "";
}

const cleanInt = (v: unknown, max: number) =>
  typeof v === "number" && Number.isFinite(v) ? Math.max(0, Math.min(max, Math.trunc(v))) : 0;

function cleanCounts(v: unknown): CardCounts {
  const out: CardCounts = {};
  if (!isObj(v)) return out;
  let n = 0;
  for (const [id, count] of Object.entries(v)) {
    if (!isCardId(id)) continue;
    const c = cleanInt(count, LIMITS.perCard);
    if (c <= 0) continue;
    out[id] = c;
    if (++n >= LIMITS.cardsPerSection) break;
  }
  return out;
}

const cleanCardRef = (v: unknown): string | null => (v === null || v === undefined ? null : isCardId(v) ? v : null);

export function cleanDeck(raw: unknown, keepId = true): Deck | null {
  if (!isObj(raw)) return null;
  const id = keepId && isUuid(raw.id) ? raw.id : newId();
  return {
    id,
    name: cleanText(raw.name, LIMITS.name).trim() || "Deck",
    legendId: cleanCardRef(raw.legendId),
    champion: cleanCardRef(raw.champion),
    main: cleanCounts(raw.main),
    side: cleanCounts(raw.side),
    battlefields: cleanCounts(raw.battlefields),
    runes: cleanCounts(raw.runes),
    updatedAt: cleanInt(raw.updatedAt, 8.64e15) || Date.now(),
  };
}

function cleanSideEntries(raw: unknown): SideEntry[] {
  const out: SideEntry[] = [];
  if (!Array.isArray(raw)) return out;
  const seen = new Set<string>();
  for (const item of raw) {
    if (!isObj(item) || !isCardId(item.cardId) || seen.has(item.cardId)) continue;
    const qty = cleanInt(item.qty, LIMITS.perCard);
    if (qty <= 0) continue;
    seen.add(item.cardId);
    out.push({ cardId: item.cardId, qty, note: cleanText(item.note, LIMITS.sideNote) });
    if (out.length >= LIMITS.sideEntries) break;
  }
  return out;
}

function cleanCardNotes(raw: unknown): HiddenEntry[] {
  const out: HiddenEntry[] = [];
  if (!Array.isArray(raw)) return out;
  const seen = new Set<string>();
  for (const h of raw) {
    if (!isObj(h) || !isCardId(h.cardId) || seen.has(h.cardId)) continue;
    seen.add(h.cardId);
    out.push({ cardId: h.cardId, note: cleanText(h.note, LIMITS.hiddenNote) });
    if (out.length >= LIMITS.hidden) break;
  }
  return out;
}

export function cleanMatchup(raw: unknown): Matchup | null {
  if (!isObj(raw)) return null;
  return {
    notes: cleanText(raw.notes, LIMITS.notes),
    plan: cleanText(raw.plan, LIMITS.plan),
    wins: cleanInt(raw.wins, LIMITS.score),
    losses: cleanInt(raw.losses, LIMITS.score),
    hidden: cleanCardNotes(raw.hidden),
    combatTricks: cleanCardNotes(raw.combatTricks),
    sideIn: cleanSideEntries(raw.sideIn),
    sideOut: cleanSideEntries(raw.sideOut),
  };
}

export function sanitizeData(raw: unknown): AppData {
  const out: AppData = { version: 1, decks: [], matchups: {}, selectedDeckId: null, selectedOppId: null };
  if (!isObj(raw)) return out;

  const idMap = new Map<string, string>();
  const rawDecks = Array.isArray(raw.decks) ? raw.decks.slice(0, LIMITS.decks) : [];
  for (const rd of rawDecks) {
    const deck = cleanDeck(rd);
    if (!deck || out.decks.some((d) => d.id === deck.id)) continue;
    if (isObj(rd) && typeof rd.id === "string") idMap.set(rd.id, deck.id);
    out.decks.push(deck);
  }

  if (isObj(raw.matchups)) {
    let count = 0;
    for (const [key, value] of Object.entries(raw.matchups)) {
      const parts = key.split("|");
      if (parts.length !== 2) continue;
      const deckId = idMap.get(parts[0]);
      if (!deckId || !isCardId(parts[1])) continue;
      const mu = cleanMatchup(value);
      if (!mu) continue;
      out.matchups[`${deckId}|${parts[1]}`] = mu;
      if (++count >= LIMITS.matchups) break;
    }
  }

  const sel = typeof raw.selectedDeckId === "string" ? idMap.get(raw.selectedDeckId) : undefined;
  out.selectedDeckId = sel ?? out.decks[0]?.id ?? null;
  out.selectedOppId = isCardId(raw.selectedOppId) ? raw.selectedOppId : null;
  return out;
}

export function cloneWithNewIds(data: AppData): AppData {
  const map = new Map(data.decks.map((d) => [d.id, newId()]));
  const matchups: AppData["matchups"] = {};
  for (const [k, v] of Object.entries(data.matchups)) {
    const [deckId, opp] = k.split("|");
    const nid = map.get(deckId);
    if (nid) matchups[`${nid}|${opp}`] = v;
  }
  return {
    ...data,
    decks: data.decks.map((d) => ({ ...d, id: map.get(d.id)! })),
    matchups,
    selectedDeckId: data.selectedDeckId ? map.get(data.selectedDeckId) ?? null : null,
  };
}
